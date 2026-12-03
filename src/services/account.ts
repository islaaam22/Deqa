import { supabase } from '@/lib/supabase'

async function ok<T>(q: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return data as T
}
export const getProfile = (uid: string) => ok<any>(supabase.from('profiles').select('*').eq('id', uid).single())
export const updateProfile = (uid: string, v: { full_name: string; phone: string | null; preferred_language: string }) => ok(supabase.from('profiles').update(v).eq('id', uid))

export const getAddresses = () => ok<any[]>(supabase.from('customer_addresses').select('*').order('created_at', { ascending: false }))
export async function saveAddress(uid: string, a: any) {
  if (a.is_default) await supabase.from('customer_addresses').update({ is_default: false }).eq('user_id', uid)
  const { id, ...rest } = a
  return id ? ok(supabase.from('customer_addresses').update(rest).eq('id', id)) : ok(supabase.from('customer_addresses').insert({ ...rest, user_id: uid }))
}
export const deleteAddress = (id: string) => ok(supabase.from('customer_addresses').delete().eq('id', id))

export const getOrders = () => ok<any[]>(supabase.from('orders').select('id,order_number,status,payment_status,payment_method,total,created_at').order('created_at', { ascending: false }))
export const getOrder = (number: string) => ok<any>(supabase.from('orders').select('*, order_items(*), order_status_history(*), payments(*)').eq('order_number', number).maybeSingle())

export async function getWishlist(uid: string): Promise<string[]> {
  const { data: w } = await supabase.from('wishlists').select('id').eq('user_id', uid).maybeSingle()
  if (!w) return []
  const { data } = await supabase.from('wishlist_items').select('product_id').eq('wishlist_id', w.id)
  return (data ?? []).map((r) => r.product_id)
}
export async function toggleWishlist(uid: string, productId: string, on: boolean) {
  let { data: w } = await supabase.from('wishlists').select('id').eq('user_id', uid).maybeSingle()
  if (!w) { const r = await supabase.from('wishlists').insert({ user_id: uid }).select('id').single(); w = r.data }
  if (!w) throw new Error('wishlist_failed')
  if (on) { const { error } = await supabase.from('wishlist_items').insert({ wishlist_id: w.id, product_id: productId }); if (error && !error.message.includes('duplicate')) throw new Error(error.message) }
  else await ok(supabase.from('wishlist_items').delete().eq('wishlist_id', w.id).eq('product_id', productId))
}
export const getMyReviews = () => ok<any[]>(supabase.from('product_reviews').select('order_item_id,status,rating'))
export const submitReview = (r: { product_id: string; order_item_id: string; user_id: string; rating: number; comment: string }) => ok(supabase.from('product_reviews').insert({ ...r, status: 'pending' }))
