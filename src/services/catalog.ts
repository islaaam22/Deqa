import { supabase } from '@/lib/supabase'
import type { Banner, Branch, Category, DeliveryZone, InfoBlock, PaymentMethod, ProductListItem } from '@/types/db'

const PRODUCT_SELECT = `*, brands(name_ar,name_en,slug), categories(name_ar,name_en,slug), product_images(url,is_primary,sort_order), inventory(quantity,variant_id)`

async function run<T>(q: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return data as T
}

export const getCategories = () => run<Category[]>(supabase.from('categories').select('*').eq('is_active', true).order('sort_order'))
// NOTE: admins can read inactive rows through RLS, so the storefront must always filter explicitly.
export const getBanners = (placement = 'hero') => {
  const now = new Date().toISOString()
  return run<Banner[]>(supabase.from('banners').select('*').eq('placement', placement).eq('is_active', true)
    .or(`starts_at.is.null,starts_at.lte.${now}`).or(`ends_at.is.null,ends_at.gt.${now}`).order('sort_order'))
}
export const getBranches = () => run<Branch[]>(supabase.from('branches').select('*').eq('is_active', true).order('sort_order'))
export const getDeliveryZones = () => run<DeliveryZone[]>(supabase.from('delivery_settings').select('*').eq('is_active', true).order('sort_order'))
export const getInstallation = () => run<InfoBlock[]>(supabase.from('installation_services').select('*').eq('is_active', true).order('sort_order'))
export const getWarranty = () => run<InfoBlock[]>(supabase.from('warranty_policies').select('*').eq('is_active', true).order('sort_order'))
export const getPaymentMethods = () => run<PaymentMethod[]>(supabase.from('payment_methods').select('*').eq('is_enabled', true).order('sort_order'))

export async function getStoreSettings(): Promise<Record<string, unknown>> {
  const rows = await run<{ key: string; value: unknown }[]>(supabase.from('store_settings').select('key,value'))
  return Object.fromEntries(rows.map((r) => [r.key, r.value]))
}

export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'popular'
export interface ProductQuery {
  search?: string; categorySlug?: string; brandId?: string
  minPrice?: number; maxPrice?: number; onlyDiscounted?: boolean; onlyInStock?: boolean
  sort?: ProductSort; page?: number; pageSize?: number; featured?: boolean
}

export async function getProducts(q: ProductQuery = {}): Promise<{ items: ProductListItem[]; total: number }> {
  const pageSize = q.pageSize ?? 12
  const page = q.page ?? 1
  let query = supabase.from('products').select(q.categorySlug ? PRODUCT_SELECT.replace('categories(', 'categories!inner(') : PRODUCT_SELECT, { count: 'exact' }).eq('is_active', true)

  if (q.categorySlug) query = query.eq('categories.slug', q.categorySlug)
  if (q.brandId) query = query.eq('brand_id', q.brandId)
  if (q.featured) query = query.eq('is_featured', true)
  if (q.minPrice != null) query = query.gte('price', q.minPrice)
  if (q.maxPrice != null) query = query.lte('price', q.maxPrice)
  if (q.onlyDiscounted) query = query.not('discount_price', 'is', null)
  if (q.search?.trim()) {
    // strip characters that have meaning in PostgREST filter syntax
    const s = q.search.trim().replace(/[%,()*\\]/g, ' ').slice(0, 80)
    query = query.or(`name_ar.ilike.%${s}%,name_en.ilike.%${s}%,sku.ilike.%${s}%`)
  }
  switch (q.sort) {
    case 'price_asc': query = query.order('price', { ascending: true }); break
    case 'price_desc': query = query.order('price', { ascending: false }); break
    case 'popular': query = query.order('sales_count', { ascending: false }); break
    default: query = query.order('created_at', { ascending: false })
  }
  const from = (page - 1) * pageSize
  const { data, error, count } = await query.range(from, from + pageSize - 1)
  if (error) throw new Error(error.message)
  let items = (data ?? []) as unknown as ProductListItem[]
  if (q.onlyInStock) items = items.filter((p) => stockOf(p) > 0)
  return { items, total: count ?? 0 }
}

export async function getProductBySlug(slug: string) {
  const { data, error } = await supabase.from('products')
    .select(`${PRODUCT_SELECT}, product_specifications(*), product_variants(*)`).eq('slug', slug).eq('is_active', true).maybeSingle()
  if (error) throw new Error(error.message)
  return data as unknown as (ProductListItem & { product_specifications: any[]; product_variants: any[] }) | null
}

export function stockOf(p: Pick<ProductListItem, 'inventory'>): number {
  return p.inventory.filter((i) => i.variant_id === null).reduce((s, i) => s + i.quantity, 0)
}
export function primaryImage(p: Pick<ProductListItem, 'product_images'>): string | null {
  const imgs = [...p.product_images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
  return imgs[0]?.url ?? null
}

export interface HomeSection { id: string; section_key: string; title_ar: string | null; title_en: string | null; body_ar: string | null; body_en: string | null; sort_order: number }
export const getHomeSections = (prefix: string) => run<HomeSection[]>(supabase.from('homepage_sections').select('*').like('section_key', `${prefix}%`).eq('is_active', true).order('sort_order'))

export interface RatingStat { product_id: string; avg_rating: number; review_count: number }
export async function getRatingStats(): Promise<Record<string, RatingStat>> {
  const rows = await run<RatingStat[]>(supabase.from('product_rating_stats').select('*').limit(2000))
  return Object.fromEntries(rows.map((r) => [r.product_id, { ...r, avg_rating: Number(r.avg_rating) }]))
}
export async function getSiteRating(): Promise<{ avg_rating: number; review_count: number } | null> {
  const { data } = await supabase.from('site_rating_stats').select('*').maybeSingle()
  return data && data.review_count > 0 ? { avg_rating: Number(data.avg_rating), review_count: data.review_count } : null
}
export interface PublicReview { id: string; reviewer_name: string | null; rating: number; comment: string | null; created_at: string; products?: { name_ar: string; name_en: string; slug: string } | null }
export const getProductReviews = (productId: string) =>
  run<PublicReview[]>(supabase.from('product_reviews').select('id,reviewer_name,rating,comment,created_at').eq('product_id', productId).eq('status', 'published').order('created_at', { ascending: false }).limit(50))
export const getLatestReviews = () =>
  run<PublicReview[]>(supabase.from('product_reviews').select('id,reviewer_name,rating,comment,created_at,products(name_ar,name_en,slug)').eq('status', 'published').order('created_at', { ascending: false }).limit(6) as any)

// Slug + main photo for the products in the cart (prices still come only from the server quote).
export async function getCartProducts(ids: string[]): Promise<Record<string, { slug: string; image: string | null }>> {
  if (!ids.length) return {}
  const rows = await run<any[]>(supabase.from('products').select('id,slug,product_images(url,is_primary,sort_order)').in('id', ids).eq('is_active', true))
  return Object.fromEntries(rows.map((r) => [r.id, { slug: r.slug, image: primaryImage(r) }]))
}
