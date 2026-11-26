import { Link } from 'react-router-dom'
import { ProductImage } from '../components/ProductImage'

export function LookbookPage() {
  return <div className="section-wrap py-16 sm:py-24"><p className="eyebrow">Urban stories</p><h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight sm:text-7xl">The art of getting dressed.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-ink/60">A sample lookbook of easy layers, expressive colour and pieces made to live in. Every image is part of this demo collection.</p>
    <div className="mt-12 grid gap-5 md:grid-cols-2"><div><ProductImage url="/product-sheet-1.png" position="0% 0%" label="Burgundy dress look" className="aspect-[4/5] w-full" /><p className="eyebrow mt-5">Look one</p><h2 className="mt-2 font-display text-3xl">The colour of confidence.</h2></div><div className="md:pt-28"><ProductImage url="/product-sheet-1.png" position="100% 0%" label="Cream overshirt look" className="aspect-[4/5] w-full" /><p className="eyebrow mt-5">Look two</p><h2 className="mt-2 font-display text-3xl">Layers that breathe.</h2></div></div>
    <div className="mt-16 bg-wine px-7 py-12 text-center text-white sm:px-16"><p className="text-xs font-bold uppercase tracking-[.2em] text-white/70">Find your edit</p><h2 className="mt-4 font-display text-4xl">Wear it your way.</h2><Link to="/shop" className="mt-6 inline-flex min-h-12 items-center bg-white px-7 text-sm font-bold uppercase tracking-wider text-ink">Shop all styles</Link></div>
  </div>
}

export function AboutPage() {
  return <div className="section-wrap grid items-center gap-12 py-16 md:grid-cols-2 sm:py-24"><div><p className="eyebrow">About the sample brand</p><h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">Style that makes room for real life.</h1><p className="mt-7 text-lg leading-8 text-ink/65">Urban Fashion is a sample boutique identity for this working ecommerce demo. Its collections mix useful everyday pieces with a little expression.</p><p className="mt-5 leading-8 text-ink/65">The storefront, catalogue, owner panel and Razorpay Test Mode checkout show how a clothing business could sell online. Products and prices shown here are illustrative.</p><Link to="/shop" className="button-dark mt-8">Browse the collection</Link></div><ProductImage url="/product-sheet-1.png" position="100% 100%" label="Ivory linen co-ord outfit" className="aspect-[4/5] w-full" /></div>
}

export function ContactPage() {
  return <div className="section-wrap max-w-4xl py-20 sm:py-28"><p className="eyebrow">Get in touch</p><h1 className="mt-4 font-display text-5xl sm:text-6xl">Contact the boutique.</h1><div className="mt-9 border-l-4 border-wine bg-white p-8"><h2 className="font-display text-2xl">Demo contact details</h2><p className="mt-4 leading-8 text-ink/65">This is a sample business. No real phone, email, address or social account has been added. A shop owner should provide and verify these details before using the site with customers.</p><Link to="/shop" className="button-outline mt-7">Explore products</Link></div></div>
}

export function NotFoundPage() {
  return <div className="section-wrap py-28 text-center"><p className="eyebrow">Page not found</p><h1 className="mt-4 font-display text-5xl">That page has moved.</h1><Link to="/" className="button-dark mt-8">Back home</Link></div>
}
