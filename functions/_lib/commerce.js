const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const gatewayIdPattern = /^(order|pay)_[A-Za-z0-9]{8,40}$/

export const isUuid = (value) => typeof value === 'string' && uuidPattern.test(value)
export const isGatewayId = (value) => typeof value === 'string' && gatewayIdPattern.test(value)

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin')
  return !origin || origin === new URL(request.url).origin
}

export async function readJson(request, maxLength = 20000) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Error('Send JSON data.')
  const raw = await request.text()
  if (raw.length > maxLength) throw new Error('Request is too large.')
  try { return JSON.parse(raw) } catch { throw new Error('Invalid JSON data.') }
}

export function cleanCustomer(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Enter delivery details.')
  const fields = ['name', 'email', 'phone', 'address', 'city', 'state', 'postal_code']
  const customer = Object.fromEntries(fields.map((field) => [field, typeof value[field] === 'string' ? value[field].trim() : '']))
  if (customer.name.length < 2 || customer.name.length > 100 || customer.address.length < 5 || customer.address.length > 250 ||
    customer.city.length < 2 || customer.city.length > 100 || customer.state.length < 2 || customer.state.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) || customer.email.length > 254 ||
    !/^[0-9+() -]{7,20}$/.test(customer.phone) || !/^[0-9]{6}$/.test(customer.postal_code)) throw new Error('Check your delivery details.')
  return customer
}

export function cleanItems(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 20) throw new Error('Bag must contain 1 to 20 items.')
  const seen = new Set()
  return value.map((item) => {
    if (!item || !isUuid(item.product_id) || typeof item.size !== 'string' || typeof item.color !== 'string' ||
      item.size.length < 1 || item.size.length > 30 || item.color.length < 1 || item.color.length > 40 ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) throw new Error('Check the pieces in your bag.')
    const key = `${item.product_id}:${item.size}:${item.color}`
    if (seen.has(key)) throw new Error('Duplicate bag items are not allowed.')
    seen.add(key)
    return { product_id: item.product_id, size: item.size, color: item.color, quantity: item.quantity }
  })
}

export function requireConfig(env, webhook = false) {
  if (!env.SUPABASE_URL || !serverKey(env) || !env.RAZORPAY_TEST_KEY_ID?.startsWith('rzp_test_') || !env.RAZORPAY_TEST_KEY_SECRET || (webhook && !env.RAZORPAY_TEST_WEBHOOK_SECRET)) {
    throw new Error('Test checkout is not configured. Add the server-side Supabase and Razorpay test keys in Cloudflare Pages.')
  }
}

function serverKey(env) {
  return env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim()
}

export class CustomerAuthError extends Error {}

export async function requireCustomer(env, request) {
  const token = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!token) throw new CustomerAuthError('Sign in to place an order.')
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || env.SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!publishableKey) throw new Error('Customer sign in is not configured.')
  const response = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/user`, {
    headers: { apikey: publishableKey, authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new CustomerAuthError('Your session expired. Sign in again.')
  const user = await response.json()
  if (!isUuid(user.id) || typeof user.email !== 'string' || !user.email.includes('@')) {
    throw new CustomerAuthError('Your account could not be verified. Sign in again.')
  }
  return user
}

export function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function equalHex(expected, received) {
  if (typeof received !== 'string' || !/^[0-9a-f]{64}$/i.test(received)) return false
  let difference = 0
  for (let index = 0; index < expected.length; index++) difference |= expected.charCodeAt(index) ^ received.toLowerCase().charCodeAt(index)
  return difference === 0
}

export async function supabaseRequest(env, path, { method = 'GET', body, prefer } = {}) {
  const key = serverKey(env)
  const url = `${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${path}`
  const response = await fetch(url, { method, headers: {
    apikey: key,
    ...(key.startsWith('sb_secret_') ? {} : { authorization: `Bearer ${key}` }),
    'user-agent': 'UrbanFashionPagesFunction/1.0',
    'content-type': 'application/json',
    ...(prefer ? { prefer } : {}),
  }, body: body === undefined ? undefined : JSON.stringify(body) })
  if (!response.ok) {
    console.error('Database request failed', response.status, response.headers.get('sb-error-code'))
    throw new Error('Database request failed. Please try again.')
  }
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

export async function razorpayRequest(env, path, { method = 'GET', body } = {}) {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, { method, headers: {
    authorization: `Basic ${btoa(`${env.RAZORPAY_TEST_KEY_ID}:${env.RAZORPAY_TEST_KEY_SECRET}`)}`,
    'content-type': 'application/json',
  }, body: body === undefined ? undefined : JSON.stringify(body) })
  if (!response.ok) {
    console.error('Razorpay test request failed', response.status)
    throw new Error(response.status === 401
      ? 'Razorpay test credentials were rejected. Ask the site owner to update them.'
      : 'Razorpay test service is unavailable. Please try again.')
  }
  return response.json()
}
