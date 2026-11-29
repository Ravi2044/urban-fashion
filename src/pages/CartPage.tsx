import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { ProductImage } from '../components/ProductImage'
import { useCart } from '../context/CartContext'
import { cartKey, formatInr } from '../lib/utils'
import { useAuth } from '../context/AuthContext'

export function CartPage() {
  const { items, subtotal, updateQuantity, remove } = useCart()
  const { user } = useAuth()
  return <div className="section-wrap py-14 sm:py-20"><p className="eyebrow">Your selection</p><h1 className="mt-3 font-display text-5xl sm:text-6xl">Shopping bag.</h1>
    {items.length === 0 ? <div className="mt-12 border border-ink/10 bg-white px-6 py-20 text-center"><p className="font-display text-3xl">Your bag is waiting.</p><p className="mt-3 text-ink/60">Find a piece you love and it will appear here.</p><Link to="/shop" className="button-dark mt-7">Explore the shop</Link></div> :
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]"><div className="divide-y divide-ink/15 border-t border-ink/15">{items.map((item) => { const key = cartKey(item.product_id, item.size, item.color); return <div className="grid grid-cols-[105px_1fr] gap-4 py-6 sm:grid-cols-[140px_1fr] sm:gap-6" key={key}>
        <Link to={`/products/${item.slug}`}><ProductImage url={item.image_url} position={item.image_position} label={item.name} className="aspect-[4/5] w-full" /></Link>
        <div className="flex flex-col justify-between"><div><Link to={`/products/${item.slug}`} className="font-display text-xl hover:text-wine sm:text-2xl">{item.name}</Link><p className="mt-2 text-sm text-ink/55">{item.size} · {item.color}</p><p className="mt-2 font-semibold">{formatInr(item.price_inr)}</p></div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div className="flex h-11 items-center border border-ink/20"><button type="button" aria-label={`Decrease ${item.name} quantity`} className="grid size-10 place-items-center" onClick={() => updateQuantity(key, item.quantity - 1)}><Minus size={15} /></button><span className="min-w-8 text-center text-sm font-semibold">{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} className="grid size-10 place-items-center" onClick={() => updateQuantity(key, item.quantity + 1)}><Plus size={15} /></button></div><button type="button" className="flex items-center gap-2 text-sm text-ink/55 underline underline-offset-4 hover:text-wine" onClick={() => remove(key)}><Trash2 size={15} /> Remove</button></div>
        </div></div> })}</div>
        <aside className="h-fit border border-ink/15 bg-white p-6 sm:p-8"><h2 className="font-display text-3xl">Order summary</h2><div className="mt-7 flex justify-between border-b border-ink/15 pb-5 text-sm"><span>Subtotal</span><strong>{formatInr(subtotal)}</strong></div><p className="mt-4 text-sm leading-6 text-ink/60">This is an estimate. The server checks current product prices before the test payment begins. No shipping charge is included in this demo.</p><Link to={user ? '/checkout' : '/account/login?next=%2Fcheckout'} className="button-wine mt-7 w-full">{user ? 'Continue to checkout' : 'Sign in to checkout'}</Link><Link to="/shop" className="mt-5 block text-center text-sm font-semibold underline underline-offset-4">Keep shopping</Link></aside>
      </div>}
  </div>
}
