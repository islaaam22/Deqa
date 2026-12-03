import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Stars } from '@/components/ui/Stars'
import { useProductReviews, useRatingStats } from '@/hooks/useQueries'
import { formatDate } from '@/utils/format'
import { getProductBySlug, stockOf, getProducts } from '@/services/catalog'
import { useCart } from '@/services/cart'
import { useDelivery, useSettings } from '@/hooks/useQueries'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { ProductCard } from '@/components/ui/ProductCard'
import { discountPercent, formatPrice, pick } from '@/utils/format'
import { whatsappLink } from '@/utils/phone'

export default function ProductDetail() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const cart = useCart()
  const { data: settings } = useSettings()
  const { data: delivery } = useDelivery()
  const [qty, setQty] = useState(1)
  const [imgIdx, setImgIdx] = useState(0)
  const [added, setAdded] = useState(false)
  const { data: p, isLoading, isError, refetch } = useQuery({ queryKey: ['product', slug], queryFn: () => getProductBySlug(slug) })
  const { data: reviews } = useProductReviews(p?.id)
  const { data: ratings } = useRatingStats()
  const { data: similar } = useQuery({
    queryKey: ['similar', p?.category_id], enabled: !!p?.categories?.slug,
    queryFn: () => getProducts({ categorySlug: p!.categories!.slug, pageSize: 5 }),
  })

  if (isLoading) return <Loading />
  if (isError) return <ErrorState onRetry={refetch} />
  if (!p) return <div className="mx-auto max-w-3xl px-4 py-12"><Empty text={lang === 'ar' ? 'المنتج غير موجود' : 'Product not found'} /></div>

  const images = [...p.product_images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
  const stock = stockOf(p)
  const pct = discountPercent(p)
  const name = pick(p as any, 'name', lang)
  const wa = (settings?.whatsapp_numbers as string[] | undefined)?.[0]
  const specs = [...(p.product_specifications ?? [])].sort((a, b) => a.sort_order - b.sort_order)
  const add = () => { cart.add({ product_id: p.id, variant_id: null, quantity: qty }); setAdded(true); setTimeout(() => setAdded(false), 2000) }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="aspect-square rounded-xl border border-line bg-surface">
            {images[imgIdx] ? <img src={images[imgIdx].url} alt={name} className="h-full w-full object-contain p-6" /> : null}
          </div>
          {images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{images.map((im, i) => (
            <button key={i} onClick={() => setImgIdx(i)} aria-label={`${i + 1}`} className={`h-16 w-16 shrink-0 rounded-lg border bg-surface p-1 ${i === imgIdx ? 'border-navy-800' : 'border-line'}`}><img src={im.url} alt="" loading="lazy" className="h-full w-full object-contain" /></button>))}</div>}
        </div>
        <div>
          {p.brands && <p className="text-sm text-ink/60">{pick(p.brands as any, 'name', lang)}</p>}
          <h1 className="mt-1 text-2xl font-bold text-navy-800">{name}</h1>
          {ratings?.[p.id] && <p className="mt-1 flex items-center gap-2 text-sm"><Stars value={ratings[p.id].avg_rating} size={16} /><span className="text-ink/60">{ratings[p.id].avg_rating.toFixed(1)} ({ratings[p.id].review_count})</span></p>}
          <p className="mt-1 text-xs text-ink/50" dir="ltr">SKU: {p.sku}</p>
          <div className="mt-4 flex items-baseline gap-3">
            <span className={`text-3xl font-bold ${p.discount_price ? 'text-sale' : 'text-navy-800'}`}>{formatPrice(p.discount_price ?? p.price, lang)}</span>
            {p.discount_price && <><span className="text-ink/50 line-through">{formatPrice(p.price, lang)}</span><span className="rounded-md bg-sale px-2 py-0.5 text-xs font-bold text-white">{lang === 'ar' ? `خصم ${pct}%` : `${pct}% OFF`}</span></>}
          </div>
          <p className={`mt-2 text-sm ${stock > 0 ? 'text-emerald-700' : 'text-red-700'}`}>{stock <= 0 ? t('common.outOfStock') : stock <= 5 ? `${t('common.lowStock')} (${stock})` : t('common.inStock')}</p>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-line">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-" className="h-10 w-10">−</button>
              <span className="w-10 text-center" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(Math.max(stock, 1), q + 1))} aria-label="+" className="h-10 w-10">+</button>
            </div>
            <button disabled={stock <= 0} onClick={add} className="rounded-lg bg-navy-800 px-6 py-3 font-semibold text-white hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-50">{added ? '✓' : t('common.addToCart')}</button>
            <button disabled={stock <= 0} onClick={() => { cart.add({ product_id: p.id, variant_id: null, quantity: qty }); nav('/checkout') }} className="rounded-lg border border-gold-500 px-6 py-3 font-semibold text-navy-800 hover:bg-gold-100 disabled:opacity-50">{lang === 'ar' ? 'اشترِ الآن' : 'Buy now'}</button>
          </div>
          {wa && <a href={whatsappLink(wa, `${lang === 'ar' ? 'استفسار عن المنتج' : 'Inquiry about'}: ${name} (${p.sku})`)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-medium text-[#128C7E] hover:underline">{lang === 'ar' ? 'استفسر عبر واتساب' : 'Ask on WhatsApp'}</a>}

          <div className="mt-6 space-y-3 text-sm">
            {pick(p as any, 'description', lang) && <p className="whitespace-pre-line text-ink/80">{pick(p as any, 'description', lang)}</p>}
            {pick(p as any, 'warranty_info', lang) && <p><strong>{t('home.warranty')}:</strong> {pick(p as any, 'warranty_info', lang)}</p>}
            {p.installation_available && <p><strong>{t('home.installation')}:</strong> {lang === 'ar' ? 'متاح لهذا المنتج' : 'available for this product'}</p>}
            {delivery?.length ? <p><strong>{t('home.delivery')}:</strong> {delivery.map((d) => pick(d as any, 'city', lang)).join('، ')}</p> : null}
          </div>
        </div>
      </div>

      {specs.length > 0 && (
        <section className="mt-10"><h2 className="mb-3 text-xl font-bold text-navy-800">{lang === 'ar' ? 'المواصفات' : 'Specifications'}</h2>
          <dl className="divide-y divide-line rounded-xl border border-line">{specs.map((s) => (
            <div key={s.id} className="grid grid-cols-2 gap-4 px-4 py-2.5 text-sm"><dt className="text-ink/60">{pick(s, 'label', lang)}</dt><dd>{pick(s, 'value', lang)}</dd></div>))}</dl></section>
      )}
      <section className="mt-10" aria-label="Reviews"><h2 className="mb-3 text-xl font-bold text-navy-800">{lang === 'ar' ? 'تقييمات العملاء' : 'Customer reviews'}</h2>
        {reviews?.length ? <ul className="space-y-3">{reviews.map((r) => (
          <li key={r.id} className="rounded-xl border border-line p-4 text-sm"><div className="flex items-center gap-3"><Stars value={r.rating} /><strong>{r.reviewer_name || (lang === 'ar' ? 'عميل' : 'Customer')}</strong><span className="text-xs text-ink/50">{formatDate(r.created_at, lang)}</span></div>{r.comment && <p className="mt-2 text-ink/80">{r.comment}</p>}</li>))}</ul>
          : <p className="text-sm text-ink/60">{lang === 'ar' ? 'لا توجد تقييمات بعد. يمكن للعملاء الذين استلموا المنتج تقييمه من صفحة طلباتهم.' : 'No reviews yet. Customers who received this product can review it from their orders page.'}</p>}</section>
      {similar && similar.items.filter((x) => x.id !== p.id).length > 0 && (
        <section className="mt-10"><h2 className="mb-3 text-xl font-bold text-navy-800">{lang === 'ar' ? 'منتجات مشابهة' : 'Similar products'}</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{similar.items.filter((x) => x.id !== p.id).slice(0, 4).map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
      )}
      <p className="mt-8"><Link to="/products" className="text-sm text-gold-600 hover:underline">← {t('nav.products')}</Link></p>
    </div>
  )
}
