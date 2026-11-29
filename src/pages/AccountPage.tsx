import { useState, type FormEvent, type PropsWithChildren } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function CustomerRoute({ children }: PropsWithChildren) {
  const { configured, loading, user } = useAuth()
  if (!configured) return <div className="section-wrap py-24 text-center"><h1 className="font-display text-4xl">Customer sign in is unavailable.</h1><p className="mt-4 text-ink/60">Connect Supabase to enable checkout.</p></div>
  if (loading) return <div className="section-wrap py-24 text-center">Checking your account…</div>
  if (!user) return <Navigate to="/account/login?next=%2Fcheckout" replace />
  return children
}

export function AccountPage() {
  const { configured, loading, user, isOwner, signIn, signUp } = useAuth()
  const [params] = useSearchParams()
  const next = params.get('next') === '/checkout' ? '/checkout' : '/shop'
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  if (loading) return <div className="section-wrap py-24 text-center">Checking your account…</div>
  if (user) return <Navigate to={isOwner ? '/admin' : next} replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    try {
      if (creating) {
        const signedIn = await signUp(email, password)
        if (!signedIn) setMessage('Check your email for the confirmation link, then return to sign in and finish checkout.')
      } else {
        await signIn(email, password)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not access your account.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="section-wrap grid min-h-[460px] place-items-center py-12 sm:py-16"><div className="card w-full max-w-md p-6 sm:p-8">
    <p className="eyebrow">Your account</p>
    <h1 className="mt-3 font-display text-3xl sm:text-4xl">{creating ? 'Create an account.' : 'Sign in.'}</h1>
    <p className="mt-3 text-sm leading-6 text-ink/60">{creating ? 'New here? Create your account to continue shopping.' : next === '/checkout' ? 'Welcome back. Sign in to continue checkout.' : 'Welcome back. Sign in to your account.'}</p>
    {!configured ? <p role="alert" className="mt-7 bg-amber-50 p-4 text-sm text-amber-950">Customer sign in is not configured yet.</p> : <>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="grid gap-2 text-sm font-semibold">Email<input name="email" type="email" className="field" autoComplete="email" required /></label>
        <label className="grid gap-2 text-sm font-semibold">Password<input name="password" type="password" className="field" autoComplete={creating ? 'new-password' : 'current-password'} minLength={6} required /></label>
        {error && <p role="alert" className="bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="bg-green-50 p-4 text-sm text-green-900">{message}</p>}
        <button className="button-wine" disabled={busy}>{busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}</button>
      </form>
      <button type="button" className="mt-5 text-sm font-semibold text-wine underline underline-offset-4" onClick={() => { setCreating(!creating); setError(''); setMessage('') }}>
        {creating ? 'Already have an account? Sign in' : 'New here? Create an account'}
      </button>
    </>}
  </div></div>
}
