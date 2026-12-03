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
        <button type="button" disabled={stock <= 0} onClick={() => cart.add({ product_id: p.id, variant_id: null, quantity: 1 })} className={`mt-2 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold text-white transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 bg-navy-800 hover:bg-navy-700`}><ShoppingCart size={16} />{t('common.addToCart')}</button>
      </div>
    </article>
  )
}
