import type { CSSProperties } from 'react'

export const formatInr = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(amount)

export const createSlug = (name: string) => name.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const cartKey = (productId: string, size: string, color: string) => `${productId}:${size}:${color}`

export const isSheetImage = (url: string) => url.startsWith('/product-sheet-')

export const productImageStyle = (url: string, position: string): CSSProperties => ({
  backgroundImage: `url(${JSON.stringify(url)})`,
  backgroundSize: isSheetImage(url) ? '200% 200%' : 'cover',
  backgroundPosition: isSheetImage(url) ? position : 'center',
})
