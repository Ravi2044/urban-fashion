import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, ShoppingBag } from 'lucide-react'
import { ProductImage } from '../components/ProductImage'
import { useCart } from '../context/CartContext'
import { formatInr } from '../lib/utils'
import { getProductBySlug } from '../services/catalog'
import type { Product } from '../types'

export function ProductPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { add } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { setLoading(true); setError(''); void getProductBySlug(slug ?? '').then((item) => { setProduct(item); setSize(item?.sizes[0] ?? ''); setColor(item?.colors[0] ?? '') }).catch(() => setError('Could not load this piece.')).finally(() => setLoading(false)) }, [slug])
  if (loading) return <div className="section-wrap py-24">Loading piece…</div>
  if (error || !product) return <div className="section-wrap py-24"><h1 className="font-display text-4xl">Piece not found.</h1><Link to="/shop" className="button-outline mt-8">Back to shop</Link></div>
  return <div className="section-wrap py-10 sm:py-14"><Link to="/shop" className="mb-7 inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wider"><ChevronLeft size={17} /> All pieces</Link>
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16"><div><ProductImage url={product.primary_image_url} position={product.image_position} label={product.name} className="aspect-[4/5] w-full" />{product.image_urls.length > 0 && <div className="mt-4 grid grid-cols-4 gap-3">{product.image_urls.map((url) => <img key={url} src={url} alt={`${product.name} detail`} className="aspect-square w-full object-cover" />)}</div>}</div>
      <div className="lg:pt-10"><p className="eyebrow">{product.category?.name ?? 'Collection'}</p><h1 className="mt-4 font-display text-5xl leading-[1.08] sm:text-6xl">{product.name}</h1><p className="mt-5 text-lg leading-8 text-ink/60">{product.short_description}</p><div className="mt-6 flex items-center gap-4 text-2xl"><strong className="font-semibold">{formatInr(product.price_inr)}</strong>{product.compare_at_price_inr && <span className="text-lg text-ink/40 line-through">{formatInr(product.compare_at_price_inr)}</span>}</div>
        <div className="mt-9 border-t border-ink/15 pt-8"><p className="mb-3 text-sm font-bold uppercase tracking-widest">Size</p><div className="flex flex-wrap gap-2">{product.sizes.map((option) => <button type="button" key={option} aria-pressed={size === option} onClick={() => setSize(option)} className={`min-h-11 min-w-12 border px-3 text-sm font-bold ${size === option ? 'border-ink bg-ink text-white' : 'border-ink/20 hover:border-ink'}`}>{option}</button>)}</div></div>
        <div className="mt-7"><p className="mb-3 text-sm font-bold uppercase tracking-widest">Colour</p><div className="flex flex-wrap gap-2">{product.colors.map((option) => <button type="button" key={option} aria-pressed={color === option} onClick={() => setColor(option)} className={`min-h-11 border px-4 text-sm font-bold ${color === option ? 'border-wine bg-wine text-white' : 'border-ink/20 hover:border-ink'}`}>{option}</button>)}</div></div>
        <button type="button" disabled={!product.in_stock || !size || !color} className="button-wine mt-9 w-full" onClick={() => { add(product, size, color); navigate('/cart') }}><ShoppingBag size={18} /> {product.in_stock ? 'Add to bag' : 'Currently unavailable'}</button>
        <p className="mt-3 flex items-center gap-2 text-sm text-ink/55"><Check size={16} className="text-wine" /> Demo product · final shipping terms to be configured</p>
        <div className="mt-10 border-t border-ink/15 pt-7"><h2 className="font-display text-2xl">The details</h2><p className="mt-3 leading-8 text-ink/65">{product.description}</p><dl className="mt-6 grid gap-3 text-sm"><div className="flex justify-between border-b border-ink/10 py-3"><dt className="font-bold">Fabric</dt><dd>{product.fabric}</dd></div><div className="flex justify-between border-b border-ink/10 py-3"><dt className="font-bold">Care</dt><dd>{product.care}</dd></div></dl></div>
      </div></div>
  </div>
}
