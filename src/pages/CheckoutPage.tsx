import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatInr } from '../lib/utils'
import type { CustomerDetails } from '../types'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

type CheckoutOrder = { order_id: string; gateway_order_id: string; amount: number; currency: string; key_id: string; receipt_token: string }
type RazorpayResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
type RazorpayOptions = {
  key: string; amount: number; currency: string; name: string; description: string; order_id: string;
  prefill: { name: string; email: string; contact: string };
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
}
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => { open: () => void } } }

async function loadRazorpay() {
  if (window.Razorpay) return
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Could not load Razorpay Checkout. Check your connection and try again.'))
    document.body.appendChild(script)
  })
}

async function postJson(url: string, body: unknown, authenticated = false) {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (authenticated) {
    const { data } = await supabase!.auth.getSession()
    if (!data.session?.access_token) throw new Error('Your session expired. Sign in again.')
    headers.authorization = `Bearer ${data.session.access_token}`
  }
  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Checkout is not available yet. Run the full Pages preview or configure the test payment keys.')
  return data
}

export function CheckoutPage() {
  const { items, subtotal, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pendingOrder, setPendingOrder] = useState<CheckoutOrder | null>(null)
  const [customer, setCustomer] = useState<CustomerDetails>({ name: '', email: '', phone: '', address: '', city: '', state: '', postal_code: '' })

  useEffect(() => { setCustomer((current) => ({ ...current, email: user?.email ?? '' })) }, [user?.email])

  const update = (field: keyof CustomerDetails, value: string) => setCustomer((current) => ({ ...current, [field]: value }))
  const startCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!items.length) return
    setBusy(true); setError('')
    try {
      await loadRazorpay()
      const order = await postJson('/api/checkout/create', {
        customer,
        items: items.map(({ product_id, size, color, quantity }) => ({ product_id, size, color, quantity })),
      }, true) as CheckoutOrder
      setPendingOrder(order)
      if (!window.Razorpay) throw new Error('Razorpay Checkout did not load.')
      const checkout = new window.Razorpay({
        key: order.key_id, amount: order.amount, currency: order.currency,
        name: 'Urban Fashion · Test', description: 'Simulated demo payment', order_id: order.gateway_order_id,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        theme: { color: '#7d293e' },
        modal: { ondismiss: () => { setBusy(false); setError('Payment window closed. Your bag is still saved.') } },
        handler: (result) => { void (async () => {
          try {
            const verified = await postJson('/api/checkout/verify', { order_id: order.order_id, ...result }) as { status: string }
            clear()
            navigate(`/order/${order.order_id}?token=${encodeURIComponent(order.receipt_token)}`, { replace: true, state: { status: verified.status } })
          } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not verify payment. Check the order status before trying again.'); setBusy(false) }
        })() },
      })
      checkout.open()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Checkout could not start.'); setBusy(false) }
  }

  if (!items.length) return <div className="section-wrap py-24 text-center"><h1 className="font-display text-4xl">Your bag is empty.</h1><Link to="/shop" className="button-dark mt-7">Shop the collection</Link></div>
  return <div className="section-wrap py-14 sm:py-20"><p className="eyebrow">Secure test flow</p><h1 className="mt-3 font-display text-5xl sm:text-6xl">Checkout.</h1><p className="mt-4 max-w-2xl text-ink/60">This is a demo. Razorpay Test Mode simulates payment; no real money moves. Please use sample delivery details.</p>
    <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]"><form onSubmit={startCheckout} className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8"><h2 className="font-display text-2xl sm:col-span-2">Delivery details</h2>
      {([['name', 'Full name', 'text'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'], ['address', 'Address', 'text'], ['city', 'City', 'text'], ['state', 'State', 'text'], ['postal_code', 'PIN code', 'text']] as const).map(([field, label, type]) => <label key={field} className={`grid gap-2 text-sm font-semibold ${field === 'address' ? 'sm:col-span-2' : ''}`}>{label}<input className="field" type={type} value={customer[field]} onChange={(event) => update(field, event.target.value)} readOnly={field === 'email'} required maxLength={field === 'address' ? 250 : 100} pattern={field === 'phone' ? '[0-9+() -]{7,20}' : field === 'postal_code' ? '[0-9]{6}' : undefined} autoComplete={field === 'postal_code' ? 'postal-code' : field === 'name' ? 'name' : field === 'email' ? 'email' : field === 'phone' ? 'tel' : field === 'address' ? 'street-address' : field === 'city' ? 'address-level2' : 'address-level1'} /></label>)}
      {error && <div role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:col-span-2"><p>{error}</p>{pendingOrder && <Link className="mt-2 inline-block font-semibold underline" to={`/order/${pendingOrder.order_id}?token=${encodeURIComponent(pendingOrder.receipt_token)}`}>Check this order’s status</Link>}</div>}
      <button className="button-wine mt-2 w-full sm:col-span-2" disabled={busy}><LockKeyhole size={18} /> {busy ? 'Preparing test payment…' : 'Pay in Razorpay Test Mode'}</button>
      <p className="text-xs leading-5 text-ink/50 sm:col-span-2">The server checks the current catalogue and final amount. A payment is marked paid only after server verification.</p>
    </form>
    <aside className="h-fit border border-ink/15 bg-white p-6 sm:p-8"><h2 className="font-display text-2xl">Your order</h2><div className="mt-6 grid gap-4">{items.map((item) => <div className="flex justify-between gap-4 border-b border-ink/10 pb-4 text-sm" key={`${item.product_id}:${item.size}:${item.color}`}><div><p className="font-semibold">{item.name}</p><p className="mt-1 text-ink/50">{item.size} / {item.color} × {item.quantity}</p></div><strong>{formatInr(item.price_inr * item.quantity)}</strong></div>)}</div><div className="mt-5 flex justify-between font-semibold"><span>Estimated subtotal</span><span>{formatInr(subtotal)}</span></div><p className="mt-4 text-xs leading-6 text-ink/50">Delivery charge: ₹0 in this demo. Final amount is confirmed by the server before the payment window opens.</p></aside></div>
  </div>
}
