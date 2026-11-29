import { cleanCustomer, cleanItems, CustomerAuthError, json, randomToken, readJson, requireConfig, requireCustomer, sameOrigin, supabaseRequest, razorpayRequest } from '../../_lib/commerce.js'

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403)
  try {
    requireConfig(env)
    const user = await requireCustomer(env, request)
    const input = await readJson(request)
    const customer = cleanCustomer({ ...input.customer, email: user.email })
    const items = cleanItems(input.items)
    const receiptToken = randomToken()
    const rows = await supabaseRequest(env, 'rpc/create_pending_order', { method: 'POST', body: { p_customer: customer, p_items: items, p_receipt_token: receiptToken } })
    const order = rows?.[0]
    if (!order || !isFinite(order.amount_inr) || !order.order_id) throw new Error('Could not prepare your order.')
    const amount = Number(order.amount_inr) * 100
    const gateway = await razorpayRequest(env, 'orders', { method: 'POST', body: { amount, currency: 'INR', receipt: order.order_number, notes: { demo: 'urban-fashion-test' } } })
    if (!gateway.id || gateway.amount !== amount || gateway.currency !== 'INR') throw new Error('Test payment order did not match.')
    const linked = await supabaseRequest(env, `orders?id=eq.${encodeURIComponent(order.order_id)}&gateway_order_id=is.null&select=id`, { method: 'PATCH', body: { gateway_order_id: gateway.id }, prefer: 'return=representation' })
    if (!Array.isArray(linked) || linked.length !== 1) throw new Error('Could not link the payment order.')
    return json({ order_id: order.order_id, gateway_order_id: gateway.id, amount, currency: 'INR', key_id: env.RAZORPAY_TEST_KEY_ID, receipt_token: receiptToken })
  } catch (cause) { return json({ error: cause instanceof Error ? cause.message : 'Checkout could not start.' }, cause instanceof CustomerAuthError ? 401 : 400) }
}
