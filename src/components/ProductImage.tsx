import { productImageStyle } from '../lib/utils'

type Props = { url: string; position: string; label: string; className?: string }

export function ProductImage({ url, position, label, className = '' }: Props) {
  return <div role="img" aria-label={label} className={`product-photo ${className}`} style={productImageStyle(url, position)} />
}
