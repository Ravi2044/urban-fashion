import { demoCategories, demoProducts } from '../data/demo'
import { supabase } from '../lib/supabase'
import type { Category, Product } from '../types'

export async function getCategories(): Promise<Category[]> {
  if (!supabase) return demoCategories
  const { data, error } = await supabase.from('categories').select('*').order('sort_order')
  if (error) throw error
  return (data ?? []) as Category[]
}

export async function getProducts(includeUnpublished = false): Promise<Product[]> {
  if (!supabase) return includeUnpublished ? demoProducts : demoProducts.filter((product) => product.is_published)
  let query = supabase.from('products').select('*, category:categories(*)').order('created_at', { ascending: false })
  if (!includeUnpublished) query = query.eq('is_published', true)
  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Product[]
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!supabase) return demoProducts.find((product) => product.slug === slug) ?? null
  const { data, error } = await supabase.from('products').select('*, category:categories(*)')
    .eq('slug', slug).eq('is_published', true).maybeSingle()
  if (error) throw error
  return data as Product | null
}
