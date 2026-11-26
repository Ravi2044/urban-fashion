import { equalHex, hmacHex, isGatewayId, json, requireConfig, supabaseRequest } from '../../_lib/commerce.js'

export async function onRequestPost({ request, env }) {
  try {
    requireConfig(env, true)
    const raw = await request.text()
    if (raw.length > 262144) return json({ error: 'Payload too large.' }, 413)
    const signature = request.headers.get('x-razorpay-signature')
    const expected = await hmacHex(env.RAZORPAY_TEST_WEBHOOK_SECRET, raw)
    if (!equalHex(expected, signature)) return json({ error: 'Invalid signature.' }, 401)
    const eventId = request.headers.get('x-razorpay-event-id')
    if (!eventId || eventId.length > 120) return json({ error: 'Missing event ID.' }, 400)
    const event = JSON.parse(raw)
    if (event.event !== 'payment.captured') return json({ received: true })
    const payment = event.payload?.payment?.entity
    if (!payment || !isGatewayId(payment.id) || !isGatewayId(payment.order_id) || !Number.isInteger(payment.amount) || payment.currency !== 'INR' || payment.status !== 'captured') return json({ error: 'Invalid payment event.' }, 400)
    await supabaseRequest(env, 'rpc/apply_test_payment_webhook', { method: 'POST', body: {
      p_event_id: eventId, p_gateway_order_id: payment.order_id,
      p_payment_id: payment.id, p_amount_paise: payment.amount,
    } })
    return json({ received: true })
  } catch (cause) { console.error('Webhook processing failed', cause instanceof Error ? cause.message : 'unknown'); return json({ error: 'Webhook could not be processed.' }, 503) }
}
