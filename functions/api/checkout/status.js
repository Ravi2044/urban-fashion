import { isUuid, json, requireConfig, supabaseRequest } from '../../_lib/commerce.js'

export async function onRequestGet({ request, env }) {
  try {
    requireConfig(env)
    const url = new URL(request.url)
    const orderId = url.searchParams.get('order_id')
    const token = url.searchParams.get('token')
    if (!isUuid(orderId) || typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,100}$/.test(token)) return json({ error: 'Invalid receipt.' }, 400)
    const rows = await supabaseRequest(env, `orders?select=order_number,payment_status,amount_inr&id=eq.${encodeURIComponent(orderId)}&receipt_token=eq.${encodeURIComponent(token)}`)
    if (!rows?.[0]) return json({ error: 'Receipt not found.' }, 404)
    return json(rows[0])
  } catch { return json({ error: 'Could not check order status.' }, 503) }
}
