export function formatPrice(amount: number, lang: string): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-SA', {
    style: 'currency', currency: 'SAR', maximumFractionDigits: 2,
  }).format(amount)
}
export function formatDate(iso: string, lang: string): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}
export function pick<T extends Record<string, unknown>>(obj: T, base: string, lang: string): string {
  const primary = obj[`${base}_${lang}`] as string | null | undefined
  const fallback = obj[`${base}_${lang === 'ar' ? 'en' : 'ar'}`] as string | null | undefined
  return primary || fallback || ''
}
export function effectivePrice(p: { price: number; discount_price: number | null }) {
  return p.discount_price ?? p.price
}
export function discountPercent(p: { price: number; discount_price: number | null }) {
  return p.discount_price ? Math.round((1 - p.discount_price / p.price) * 100) : 0
}
