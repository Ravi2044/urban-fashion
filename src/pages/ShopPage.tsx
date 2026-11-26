import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getCategories, getProducts } from '../services/catalog'
import type { Category, Product } from '../types'

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [sort, setSort] = useState('featured')

  useEffect(() => { void Promise.all([getProducts(), getCategories()]).then(([items, groups]) => { setProducts(items); setCategories(groups) }).catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load the collection.')).finally(() => setLoading(false)) }, [])
  const activeCategory = params.get('category') ?? ''
  const sizes = useMemo(() => [...new Set(products.flatMap((product) => product.sizes))], [products])
  const colors = useMemo(() => [...new Set(products.flatMap((product) => product.colors))], [products])
  const visible = useMemo(() => {
    const list = products.filter((product) => (!activeCategory || product.category?.slug === activeCategory) &&
      (!search || `${product.name} ${product.short_description}`.toLowerCase().includes(search.toLowerCase())) &&
      (!size || product.sizes.includes(size)) && (!color || product.colors.includes(color)))
    return [...list].sort((a, b) => sort === 'price-asc' ? a.price_inr - b.price_inr : sort === 'price-desc' ? b.price_inr - a.price_inr : Number(b.featured) - Number(a.featured))
  }, [products, activeCategory, search, size, color, sort])

  return <div className="section-wrap py-14 sm:py-20"><p className="eyebrow">Urban collection</p><div className="mt-3 flex flex-wrap items-end justify-between gap-4"><h1 className="font-display text-5xl sm:text-6xl">Shop the edit.</h1><p className="max-w-sm text-sm leading-7 text-ink/60">Discover sample styles designed for the everyday and everything around it.</p></div>
    <div className="mt-10 flex flex-wrap gap-2 border-b border-ink/15 pb-5">{[{ slug: '', name: 'All' }, ...categories].map((item) => <button type="button" key={item.slug} onClick={() => setParams(item.slug ? { category: item.slug } : {})} className={`min-h-10 border px-5 text-xs font-bold uppercase tracking-[.12em] ${activeCategory === item.slug ? 'border-ink bg-ink text-white' : 'border-ink/20 hover:border-ink'}`}>{item.name}</button>)}</div>
    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
      <label className="sr-only" htmlFor="product-search">Search pieces</label><input id="product-search" className="field" placeholder="Search pieces" value={search} onChange={(event) => setSearch(event.target.value)} />
      <label className="sr-only" htmlFor="size-filter">Size</label><select id="size-filter" className="field" value={size} onChange={(event) => setSize(event.target.value)}><option value="">All sizes</option>{sizes.map((item) => <option key={item}>{item}</option>)}</select>
      <label className="sr-only" htmlFor="color-filter">Colour</label><select id="color-filter" className="field" value={color} onChange={(event) => setColor(event.target.value)}><option value="">All colours</option>{colors.map((item) => <option key={item}>{item}</option>)}</select>
      <label className="sr-only" htmlFor="sort-products">Sort products</label><select id="sort-products" className="field" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select>
    </div>
    <div className="mb-7 mt-7 text-sm text-ink/60">{loading ? 'Loading collection…' : `${visible.length} pieces`}</div>
    {error && <p role="alert" className="my-8 border border-red-200 bg-red-50 p-5 text-red-800">{error}</p>}
    {!loading && !error && visible.length === 0 && <p className="border border-ink/10 bg-white p-10 text-center text-ink/60">No pieces match those filters.</p>}
    <div className="grid gap-x-5 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">{visible.map((product) => <ProductCard key={product.id} product={product} />)}</div>
  </div>
}
