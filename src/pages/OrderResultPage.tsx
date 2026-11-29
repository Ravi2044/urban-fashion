import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock3 } from 'lucide-react'
import { formatInr } from '../lib/utils'

type Status = { order_number: string; payment_status: 'pending' | 'paid' | 'failed'; amount_inr: number }

export function OrderResultPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const [status, setStatus] = useState<Status | null>(null)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const token = params.get('token') ?? ''
  useEffect(() => {
    if (!id || !token) { setError('Order receipt link is incomplete.'); return }
    const controller = new AbortController()
    void fetch(`/api/checkout/status?order_id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`, { signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error('Order receipt is unavailable.'); return response.json() as Promise<Status> })
      .then(setStatus).catch((cause) => { if (cause.name !== 'AbortError') setError(cause.message) })
    return () => controller.abort()
  }, [id, token, refresh])
  return <div className="section-wrap max-w-3xl py-24 text-center"><p className="eyebrow">Demo order · Razorpay Test Mode</p>{error ? <><h1 className="mt-4 font-display text-4xl">We could not verify this receipt.</h1><p role="alert" className="mt-5 text-red-700">{error}</p></> : !status ? <p className="mt-6">Checking your order…</p> : status.payment_status === 'paid' ? <><CheckCircle2 className="mx-auto mt-6 text-wine" size={54} /><h1 className="mt-5 font-display text-5xl">Payment completed.</h1><p className="mt-5 text-ink/65">Order {status.order_number} · {formatInr(status.amount_inr)}. This was a simulated payment; no real money moved.</p></> : <><Clock3 className="mx-auto mt-6 text-wine" size={54} /><h1 className="mt-5 font-display text-5xl">Payment is being checked.</h1><p className="mt-5 text-ink/65">Order {status.order_number}. Please do not repeat the payment until its status is confirmed.</p></>}
    {status?.payment_status === 'pending' && <button type="button" className="button-outline mt-8" onClick={() => setRefresh((value) => value + 1)}>Refresh payment status</button>}
    <Link to="/shop" className="button-dark mt-9">Back to collection</Link>
  </div>
}
