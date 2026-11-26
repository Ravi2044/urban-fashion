export type Category = {
  id: string
  name: string
  slug: string
  description: string
  sort_order: number
}

export type Product = {
  id: string
  category_id: string
  name: string
  slug: string
  short_description: string
  description: string
  price_inr: number
  compare_at_price_inr: number | null
  primary_image_url: string
  image_urls: string[]
  image_position: string
  sizes: string[]
  colors: string[]
  fabric: string
  care: string
  featured: boolean
  in_stock: boolean
  is_published: boolean
  created_at?: string
  updated_at?: string
  category?: Category
}

export type CartItem = {
  product_id: string
  slug: string
  name: string
  price_inr: number
  image_url: string
  image_position: string
  size: string
  color: string
  quantity: number
}

export type CustomerDetails = {
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  postal_code: string
}

export type OwnerProfile = {
  user_id: string
  display_name: string
  is_owner: boolean
}

export type StoreOrder = {
  id: string
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string
  amount_inr: number
  payment_status: 'pending' | 'paid' | 'failed'
  fulfillment_status: 'new' | 'packed' | 'shipped' | 'completed' | 'cancelled'
  created_at: string
}
