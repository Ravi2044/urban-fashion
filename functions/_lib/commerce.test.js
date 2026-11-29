import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanItems, equalHex, hmacHex, requireConfig, supabaseRequest } from './commerce.js'
import { onRequestPost as createOrder } from '../api/checkout/create.js'
import { onRequestPost as verifyPayment } from '../api/checkout/verify.js'
import { onRequestPost as receiveWebhook } from '../api/razorpay/webhook.js'

const env = {
  SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'server-only-key',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
  RAZORPAY_TEST_KEY_ID: 'rzp_test_example', RAZORPAY_TEST_KEY_SECRET: 'test-secret',
  RAZORPAY_TEST_WEBHOOK_SECRET: 'webhook-secret',
}
const orderId = '30000000-0000-4000-8000-000000000001'
const productId = '20000000-0000-4000-8000-000000000001'
const gatewayOrderId = 'order_1234567890'
const paymentId = 'pay_1234567890'

function request(path, body, extra = {}) {
  return new Request(`https://demo.example${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://demo.example', ...extra }, body: JSON.stringify(body) })
}

afterEach(() => vi.unstubAllGlobals())

describe('test checkout boundaries', () => {
  it('rejects duplicate cart lines before creating an order', () => {
    expect(() => cleanItems([
      { product_id: productId, size: 'M', color: 'Burgundy', quantity: 1 },
      { product_id: productId, size: 'M', color: 'Burgundy', quantity: 1 },
    ])).toThrow('Duplicate')
  })

  it('refuses a live Razorpay key in this test-only demo', () => {
    expect(() => requireConfig({ ...env, RAZORPAY_TEST_KEY_ID: 'rzp_live_not_allowed' })).toThrow('not configured')
  })

  it('sends a modern Supabase secret key with a server identity', async () => {
    const fetchMock = vi.fn(async () => Response.json([]))
    vi.stubGlobal('fetch', fetchMock)
    const modern = { ...env, SUPABASE_SERVICE_ROLE_KEY: '', SUPABASE_SECRET_KEY: 'sb_secret_example' }
    expect(() => requireConfig(modern)).not.toThrow()
    await supabaseRequest(modern, 'orders?select=id')
    const headers = fetchMock.mock.calls[0][1].headers
    expect(headers.apikey).toBe('sb_secret_example')
    expect(headers).not.toHaveProperty('authorization')
    expect(headers['user-agent']).toBe('UrbanFashionPagesFunction/1.0')
  })

  it('rejects an order before touching the database when the customer is signed out', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const result = await createOrder({ request: request('/api/checkout/create', {}), env })
    expect(result.status).toBe(401)
    expect((await result.json()).error).toContain('Sign in')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects an expired customer token before creating an order', async () => {
    const fetchMock = vi.fn(async () => Response.json({}, { status: 401 }))
    vi.stubGlobal('fetch', fetchMock)
    const result = await createOrder({ request: request('/api/checkout/create', {}, { authorization: 'Bearer expired-token' }), env })
    expect(result.status).toBe(401)
    expect((await result.json()).error).toContain('session expired')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain('/auth/v1/user')
  })

  it('uses the server order amount and never a browser-supplied price', async () => {
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      calls.push({ url: String(url), body: init?.body && JSON.parse(init.body) })
      if (String(url).includes('/auth/v1/user')) {
        expect(init.headers.apikey).toBe(env.VITE_SUPABASE_PUBLISHABLE_KEY)
        expect(init.headers.authorization).toBe('Bearer valid-customer-token')
        return Response.json({ id: '10000000-0000-4000-8000-000000000001', email: 'buyer@example.com' })
      }
      if (String(url).includes('rpc/create_pending_order')) return Response.json([{ order_id: orderId, order_number: 'UF-TEST-1', amount_inr: 3890 }])
      if (String(url).includes('api.razorpay.com/v1/orders')) return Response.json({ id: gatewayOrderId, amount: 389000, currency: 'INR' })
      if (String(url).includes('gateway_order_id=is.null')) return Response.json([{ id: orderId }])
      throw new Error(`Unexpected ${url}`)
    }))
    const result = await createOrder({ request: request('/api/checkout/create', {
      customer: { name: 'Test Buyer', email: 'forged@example.com', phone: '9999999999', address: 'Sample address', city: 'Sample City', state: 'Punjab', postal_code: '144401' },
      items: [{ product_id: productId, size: 'M', color: 'Burgundy', quantity: 1, price_inr: 1 }],
    }, { authorization: 'Bearer valid-customer-token' }), env })
    expect(result.status).toBe(200)
    expect((await result.json()).amount).toBe(389000)
    expect(calls.find((call) => call.url.includes('api.razorpay.com/v1/orders')).body.amount).toBe(389000)
    expect(calls.find((call) => call.url.includes('rpc/create_pending_order')).body.p_items[0]).not.toHaveProperty('price_inr')
    expect(calls.find((call) => call.url.includes('rpc/create_pending_order')).body.p_customer.email).toBe('buyer@example.com')
  })

  it('rejects a tampered callback before contacting the database or gateway', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const result = await verifyPayment({ request: request('/api/checkout/verify', { order_id: orderId, razorpay_order_id: gatewayOrderId, razorpay_payment_id: paymentId, razorpay_signature: '0'.repeat(64) }), env })
    expect(result.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('confirms only a captured payment for the exact order amount', async () => {
    const signature = await hmacHex(env.RAZORPAY_TEST_KEY_SECRET, `${gatewayOrderId}|${paymentId}`)
    expect(equalHex(signature, signature)).toBe(true)
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (String(url).includes('/orders?')) return Response.json([{ id: orderId, amount_inr: 3890, gateway_order_id: gatewayOrderId }])
      if (String(url).includes('/payments/')) return Response.json({ id: paymentId, order_id: gatewayOrderId, amount: 389000, currency: 'INR', status: 'captured' })
      if (String(url).includes('rpc/confirm_test_payment')) return Response.json('paid')
      throw new Error(`Unexpected ${url}`)
    }))
    const result = await verifyPayment({ request: request('/api/checkout/verify', { order_id: orderId, razorpay_order_id: gatewayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature }), env })
    expect(result.status).toBe(200)
    expect(await result.json()).toEqual({ status: 'paid' })
  })

  it('does not confirm a payment whose amount differs from the stored order', async () => {
    const signature = await hmacHex(env.RAZORPAY_TEST_KEY_SECRET, `${gatewayOrderId}|${paymentId}`)
    const fetchMock = vi.fn(async (url) => {
      if (String(url).includes('/orders?')) return Response.json([{ id: orderId, amount_inr: 3890, gateway_order_id: gatewayOrderId }])
      if (String(url).includes('/payments/')) return Response.json({ id: paymentId, order_id: gatewayOrderId, amount: 100, currency: 'INR', status: 'captured' })
      throw new Error(`Unexpected ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)
    const result = await verifyPayment({ request: request('/api/checkout/verify', { order_id: orderId, razorpay_order_id: gatewayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature }), env })
    expect(result.status).toBe(400)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('rejects an unsigned webhook without touching orders', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const result = await receiveWebhook({ request: request('/api/razorpay/webhook', { event: 'payment.captured' }, { 'x-razorpay-signature': '0'.repeat(64), 'x-razorpay-event-id': 'evt_1' }), env })
    expect(result.status).toBe(401)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
