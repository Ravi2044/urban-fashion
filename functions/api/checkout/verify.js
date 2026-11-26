import { equalHex, hmacHex, isGatewayId, isUuid, json, readJson, requireConfig, sameOrigin, supabaseRequest, razorpayRequest } from '../../_lib/commerce.js'

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403)
  try {
    requireConfig(env)
    const input = await readJson(request, 5000)
    if (!isUuid(input.order_id) || !isGatewayId(input.razorpay_order_id) || !isGatewayId(input.razorpay_payment_id)) throw new Error('Invalid payment response.')
    const expected = await hmacHex(env.RAZORPAY_TEST_KEY_SECRET, `${input.razorpay_order_id}|${input.razorpay_payment_id}`)
    if (!equalHex(expected, input.razorpay_signature)) throw new Error('Payment signature could not be verified.')
    const rows = await supabaseRequest(env, `orders?select=id,amount_inr,gateway_order_id,receipt_token&id=eq.${encodeURIComponent(input.order_id)}&gateway_order_id=eq.${encodeURIComponent(input.razorpay_order_id)}`)
    const order = rows?.[0]
    if (!order) throw new Error('Payment order not found.')
    const payment = await razorpayRequest(env, `payments/${encodeURIComponent(input.razorpay_payment_id)}`)
    if (payment.id !== input.razorpay_payment_id || payment.order_id !== input.razorpay_order_id || payment.amount !== order.amount_inr * 100 || payment.currency !== 'INR') throw new Error('Payment details do not match this order.')
    const captured = payment.status === 'captured'
    if (!captured && payment.status !== 'authorized') throw new Error('Payment has not succeeded.')
    const status = await supabaseRequest(env, 'rpc/confirm_test_payment', { method: 'POST', body: {
      p_order_id: order.id, p_gateway_order_id: input.razorpay_order_id,
      p_payment_id: input.razorpay_payment_id, p_amount_paise: payment.amount, p_captured: captured,
    } })
    return json({ status })
  } catch (cause) { return json({ error: cause instanceof Error ? cause.message : 'Could not verify payment.' }, 400) }
}
