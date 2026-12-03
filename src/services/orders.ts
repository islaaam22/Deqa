import { supabase } from '@/lib/supabase'
import type { CartLine } from './cart'

export interface PricedLine { product_id: string; variant_id: string | null; quantity: number; unit_price: number; line_total: number; name_ar: string; name_en: string; sku: string }
export interface Quote { lines: PricedLine[]; subtotal: number; discount_total: number; delivery_fee: number; total: number; coupon_code: string | null; is_pickup: boolean }

async function call<T>(fn: string, body: unknown): Promise<T> {
  const { data: s } = await supabase.auth.getSession()
  const base = import.meta.env.VITE_SUPABASE_URL as string
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string
  const res = await fetch(`${base}/functions/v1/${fn}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${s.session?.access_token ?? key}` },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(json.error ?? 'request_failed'), { code: json.error ?? 'request_failed', detail: json.detail })
  return json as T
}

export interface CartQuote { lines: PricedLine[]; subtotal: number }
export const quoteCart = (items: CartLine[]) => call<CartQuote>('quote', { items, cart_only: true })
export const quote = (items: CartLine[], zoneId: string | null, coupon?: string) =>
  call<Quote>('quote', { items, delivery_zone_id: zoneId, coupon_code: coupon || null })

export interface OrderInput {
  items: CartLine[]; customer_name: string; customer_phone: string; customer_email?: string
  payment_method: string; delivery_zone_id: string | null; coupon_code?: string; notes?: string
  address: { city: string; district: string; street: string; building_number?: string; additional_info?: string }
}
export interface OrderResult { order_id: string; order_number: string; tracking_token: string; status: string; payment_status: string; payment_method: string; subtotal: number; discount_total: number; delivery_fee: number; total: number }
export const placeOrder = (o: OrderInput) => call<OrderResult>('place-order', o)
