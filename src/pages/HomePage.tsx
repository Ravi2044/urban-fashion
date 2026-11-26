import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { getProducts } from '../services/catalog'
import type { Product } from '../types'

export function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([])
  const [error, setError] = useState('')
  useEffect(() => { void getProducts().then((items) => setFeatured(items.filter((item) => item.featured).slice(0, 4))).catch(() => setError('Collection is temporarily unavailable.')) }, [])
  return <>
    <section className="relative min-h-[610px] overflow-hidden bg-[#9a7e69] sm:min-h-[700px]">
      <img src="/hero-editorial.png" alt="Contemporary fashion editorial with two models" className="absolute inset-0 size-full object-cover object-[35%_center] sm:object-[65%_center]" />
      <div className="hero-overlay absolute inset-0" />
      <div className="section-wrap relative z-10 flex min-h-[610px] items-center sm:min-h-[700px]"><div className="max-w-[570px] py-20 text-white">
        <p className="text-xs font-bold uppercase tracking-[.32em] text-white/80">New season · Everyday expression</p>
        <h1 className="mt-6 font-display text-6xl leading-[1.03] sm:text-7xl lg:text-[92px]">Wear what<br /><em>moves you.</em></h1>
        <p className="mt-7 max-w-md text-lg leading-8 text-white/90">Considered pieces, easy silhouettes, and the freedom to make every day your own.</p>
        <Link to="/shop" className="mt-9 inline-flex min-h-14 items-center bg-white px-8 text-sm font-bold uppercase tracking-[.15em] text-ink transition hover:bg-blush">Shop the collection <ArrowUpRight size={17} className="ml-4" /></Link>
      </div></div>
      <div className="absolute bottom-5 right-6 z-10 hidden text-xs font-semibold uppercase tracking-[.2em] text-white/75 sm:block">Urban Fashion / Demo 2026</div>
    </section>

    <div className="border-b border-ink/10 bg-white"><div className="section-wrap grid gap-4 py-5 text-xs font-bold uppercase tracking-[.14em] text-ink/65 sm:grid-cols-3">
      <span className="flex items-center gap-3"><Sparkles size={17} className="text-wine" /> Sample capsule collection</span>
      <span className="flex items-center gap-3"><ShieldCheck size={17} className="text-wine" /> Secure test checkout flow</span>
      <span className="flex items-center gap-3"><Truck size={17} className="text-wine" /> Delivery terms to be configured</span>
    </div></div>

    <section className="section-wrap py-20 sm:py-28"><div className="mb-9 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Find your edit</p><h2 className="mt-3 font-display text-4xl sm:text-5xl">Made for every mood.</h2></div><Link className="border-b border-ink pb-1 text-sm font-bold uppercase tracking-widest" to="/shop">Explore all</Link></div>
      <div className="grid gap-4 md:grid-cols-3">{[
        { label: 'Women', text: 'The art of ease', url: '/product-sheet-1.png', position: '0% 0%', href: '/shop?category=women' },
        { label: 'Men', text: 'Modern essentials', url: '/product-sheet-1.png', position: '100% 0%', href: '/shop?category=men' },
        { label: 'Kids', text: 'Little adventures', url: '/product-sheet-2.png', position: '100% 0%', href: '/shop?category=kids' },
      ].map((item) => <Link to={item.href} className="group relative block overflow-hidden" key={item.label}><ProductImage url={item.url} position={item.position} label={`${item.label} collection`} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-105" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-7 pt-20 text-white"><p className="text-xs font-bold uppercase tracking-[.2em]">{item.text}</p><h3 className="mt-2 flex items-center justify-between font-display text-3xl">{item.label}<ArrowUpRight /></h3></div></Link>)}</div>
    </section>

    <section className="border-y border-ink/10 bg-white py-20 sm:py-28"><div className="section-wrap"><div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">The collection</p><h2 className="mt-3 font-display text-4xl sm:text-5xl">Pieces worth repeating.</h2></div><Link className="button-outline" to="/shop">View all pieces</Link></div>
      {error && <p role="alert" className="text-wine">{error}</p>}
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    </div></section>

    <section className="section-wrap grid items-center gap-10 py-20 md:grid-cols-2 md:gap-16 sm:py-28"><div className="overflow-hidden"><ProductImage url="/product-sheet-2.png" position="0% 100%" label="Fashion lookbook preview" className="aspect-[4/5] w-full" /></div><div><p className="eyebrow">The lookbook</p><h2 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">A wardrobe that feels like you.</h2><p className="mt-6 max-w-md text-lg leading-8 text-ink/65">A few expressive pieces can make the everyday feel fresh. Browse our sample styling stories and build a look your own way.</p><Link to="/lookbook" className="button-dark mt-8">See the lookbook</Link></div></section>
  </>
}
