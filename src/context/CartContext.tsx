import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { cartKey } from '../lib/utils'
import type { CartItem, Product } from '../types'

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  add: (product: Product, size: string, color: string) => void
  updateQuantity: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'urban-fashion-cart-v1'

function readStoredCart(): CartItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item) => item && typeof item.product_id === 'string' &&
      typeof item.size === 'string' && typeof item.color === 'string' &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10) as CartItem[]
  } catch { return [] }
}

export function CartProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart)
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) }, [items])

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price_inr * item.quantity, 0),
    add: (product, size, color) => setItems((current) => {
      const key = cartKey(product.id, size, color)
      const found = current.find((item) => cartKey(item.product_id, item.size, item.color) === key)
      if (found) return current.map((item) => cartKey(item.product_id, item.size, item.color) === key
        ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item)
      return [...current, {
        product_id: product.id, slug: product.slug, name: product.name,
        price_inr: product.price_inr, image_url: product.primary_image_url,
        image_position: product.image_position, size, color, quantity: 1,
      }]
    }),
    updateQuantity: (key, quantity) => setItems((current) => current.map((item) =>
      cartKey(item.product_id, item.size, item.color) === key
        ? { ...item, quantity: Math.min(10, Math.max(1, Math.trunc(quantity))) } : item)),
    remove: (key) => setItems((current) => current.filter((item) => cartKey(item.product_id, item.size, item.color) !== key)),
    clear: () => setItems([]),
  }), [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart requires CartProvider')
  return value
}
