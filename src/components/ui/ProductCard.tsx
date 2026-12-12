import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Heart, ShoppingCart } from 'lucide-react'
import { pick, formatPrice, discountPercent } from '@/utils/format'
import { primaryImage, stockOf } from '@/services/catalog'
import { useWishlist } from '@/hooks/useWishlist'
import { useRatingStats } from '@/hooks/useQueries'
import { useCart } from '@/services/cart'
import { Stars } from './Stars'
import type { ProductListItem } from '@/types/db'

export function ProductCard({ p }: { p: ProductListItem }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const img = primaryImage(p)
  const stock = stockOf(p)
  const pct = discountPercent(p)
  const onSale = pct > 0
  const wl = useWishlist()
  const cart = useCart()
  const { data: ratings } = useRatingStats()
  const rating = ratings?.[p.id]
  const liked = wl.has(p.id)
  const brand = p.brands ? pick(p.brands as any, 'name', lang) : ''
  const saved = p.discount_price ? p.price - p.discount_price : 0
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl border-line hover:border-gold-500 ${stock <= 0 ? 'opacity-75' : ''}`}>
      <Link to={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden bg-surface">
        {img ? <img src={img} alt={pick(p as any, 'name', lang)} loading="lazy" className={`h-full w-full object-contain p-4 transition duration-500 group-hover:scale-110 ${stock <= 0 ? 'grayscale' : ''}`} /> : <div className="grid h-full place-items-center text-xs text-ink/40">—</div>}
        {onSale && <span className="absolute start-0 top-3 rounded-e-full bg-sale px-3 py-1 text-xs font-bold text-white shadow">{lang === 'ar' ? `خصم ${pct}%` : `${pct}% OFF`}</span>}
        {stock <= 0 && <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-semibold text-white">{t('common.outOfStock')}</span>}
      </Link>
      <button type="button" onClick={() => wl.toggle(p.id)} aria-pressed={liked} aria-label="Wishlist" className="absolute end-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow transition hover:scale-110 hover:bg-white"><Heart size={17} className={liked ? 'fill-sale text-sale' : 'text-navy-800'} /></button>
      <div className="flex flex-1 flex-col gap-1 p-4">
        {brand && <span className="text-xs text-ink/60">{brand}</span>}
        <Link to={`/products/${p.slug}`} className="line-clamp-2 min-h-[2.75rem] text-sm font-semibold text-navy-800 transition group-hover:text-gold-600">{pick(p as any, 'name', lang)}</Link>
        {rating && <span className="flex items-center gap-1 text-xs text-ink/60"><Stars value={rating.avg_rating} /> ({rating.review_count})</span>}
        <div className="mt-1 flex min-h-[1.75rem] flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-navy-800">{formatPrice(p.discount_price ?? p.price, lang)}</span>
          {onSale && <span className="text-xs text-ink/50 line-through">{formatPrice(p.price, lang)}</span>}
        </div>
        <div className="min-h-[1.25rem]">{onSale && <span className="inline-block rounded bg-sale-50 px-2 py-0.5 text-xs font-semibold text-sale">{lang === 'ar' ? `وفّر ${formatPrice(saved, lang)}` : `Save ${formatPrice(saved, lang)}`}</span>}</div>
        <span className={`text-xs ${stock > 0 ? 'text-emerald-700' : 'text-red-700'}`}>{stock <= 0 ? t('common.outOfStock') : stock <= 5 ? t('common.lowStock') : t('common.inStock')}</span>
        <button type="button" disabled={stock <= 0} onClick={() => cart.add({ product_id: p.id, variant_id: null, quantity: 1 })} className="btn-primary btn-sm mt-2 w-full"><ShoppingCart size={16} />{t('common.addToCart')}</button>
      </div>
    </article>
  )
}

// Compact horizontal card (image beside the details) — used for "New arrivals" so it doesn't look like the other rows.
export function ProductCardCompact({ p }: { p: ProductListItem }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const img = primaryImage(p); const stock = stockOf(p); const pct = discountPercent(p); const onSale = pct > 0
  const cart = useCart()
  const brand = p.brands ? pick(p.brands as any, 'name', lang) : ''
  return (
    <article className={`group relative flex gap-4 overflow-hidden rounded-2xl border border-line bg-white p-3 transition duration-300 hover:border-gold-500 hover:shadow-lg ${stock <= 0 ? 'opacity-75' : ''}`}>
      <Link to={`/products/${p.slug}`} className="relative block h-28 w-28 flex-none overflow-hidden rounded-xl bg-surface sm:h-32 sm:w-32">
        {img ? <img src={img} alt={pick(p as any, 'name', lang)} loading="lazy" className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-110" /> : null}
        <span className="absolute start-1 top-1 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-extrabold text-navy-900">{lang === 'ar' ? 'جديد' : 'NEW'}</span>
        {onSale && <span className="absolute inset-x-0 bottom-0 bg-sale py-0.5 text-center text-[10px] font-bold text-white">{lang === 'ar' ? `خصم ${pct}%` : `${pct}% OFF`}</span>}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
        <div>
          {brand && <span className="text-xs text-ink/60">{brand}</span>}
          <Link to={`/products/${p.slug}`} className="line-clamp-2 text-sm font-semibold text-navy-800 transition group-hover:text-gold-600">{pick(p as any, 'name', lang)}</Link>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-base font-bold text-navy-800">{formatPrice(p.discount_price ?? p.price, lang)}</div>
            {onSale && <div className="text-xs text-ink/50 line-through">{formatPrice(p.price, lang)}</div>}
          </div>
          <button type="button" disabled={stock <= 0} onClick={() => cart.add({ product_id: p.id, variant_id: null, quantity: 1 })} aria-label={t('common.addToCart')} className="btn-primary grid h-10 w-10 flex-none place-items-center !p-0"><ShoppingCart size={17} /></button>
        </div>
      </div>
    </article>
  )
}
