import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { ProductImage } from './ProductImage'
import { formatInr } from '../lib/utils'
import type { Product } from '../types'

export function ProductCard({ product }: { product: Product }) {
  return <article className="group">
    <Link to={`/products/${product.slug}`} className="block overflow-hidden" aria-label={`View ${product.name}`}>
      <ProductImage url={product.primary_image_url} position={product.image_position} label={product.name}
        className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.025]" />
    </Link>
    <div className="flex items-start justify-between gap-3 pt-4">
      <div><p className="eyebrow !text-[10px]">{product.category?.name ?? 'Collection'}</p>
        <h3 className="mt-1 font-display text-xl leading-tight"><Link to={`/products/${product.slug}`} className="hover:text-wine">{product.name}</Link></h3>
        <div className="mt-2 flex items-center gap-2 text-sm"><strong>{formatInr(product.price_inr)}</strong>
          {product.compare_at_price_inr && <span className="text-ink/45 line-through">{formatInr(product.compare_at_price_inr)}</span>}</div>
      </div>
      <Link to={`/products/${product.slug}`} aria-label={`View details for ${product.name}`} className="mt-1 grid size-9 shrink-0 place-items-center border border-ink/20 hover:bg-ink hover:text-white"><ArrowUpRight size={17} /></Link>
    </div>
  </article>
}
