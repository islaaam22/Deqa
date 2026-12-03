import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { BannerSlide } from '@/components/ui/BannerSlide'
import { ScrollRow } from '@/components/ui/ScrollRow'
import { Stars } from '@/components/ui/Stars'
import { useLatestReviews, useSiteRating, useHomeSections, useBanners, useBranches, useCategories, useDelivery, useInstallation, useProducts, useWarranty } from '@/hooks/useQueries'
import { ProductCard } from '@/components/ui/ProductCard'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { pick, formatPrice } from '@/utils/format'
import { telLink } from '@/utils/phone'
import type { ProductQuery } from '@/services/catalog'

function Section({ title, to, children, sale }: { title: string; to?: string; children: React.ReactNode; sale?: boolean }) {
  const { t } = useTranslation()
  const body = (
    <section className="mx-auto max-w-7xl px-4 pt-12">
      <div className="mb-5 flex items-end justify-between">
        <h2 className={`flex items-center gap-2 text-2xl font-bold ${sale ? 'text-sale' : 'text-navy-800'}`}>{sale && <span className="rounded bg-sale px-2 py-0.5 text-sm text-white">%</span>}{title}</h2>
        {to && <Link to={to} className="text-sm font-medium text-gold-600 hover:underline">{t('common.viewAll')}</Link>}
      </div>
      {children}
    </section>
  )
  return sale ? <div className="mt-12 border-y border-sale/20 bg-sale-50 pb-10">{body}</div> : body
}

function ProductRow({ query, to }: { query: ProductQuery; to?: string }) {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useProducts({ pageSize: 10, ...query })
  void to
  if (isLoading) return <Loading />
  if (isError) return <ErrorState onRetry={refetch} />
  if (!data?.items.length) return <Empty text={t('home.emptySection')} />
  return <ScrollRow>{data.items.map((p) => <div key={p.id} className="w-[46%] flex-none snap-start sm:w-[31%] lg:w-[23.5%]"><ProductCard p={p} /></div>)}</ScrollRow>
}

function HeroSlider() {
  const { i18n } = useTranslation()
  const lang = i18n.language
  const { data } = useBanners('hero')
  const [i, setI] = useState(0)
  const n = data?.length ?? 0
  useEffect(() => { if (n < 2) return; const t = setInterval(() => setI((v) => (v + 1) % n), 6000); return () => clearInterval(t) }, [n])
  if (!n) return null
  const b = data![i % n]
  return (
    <div className="relative">
      <BannerSlide b={b} lang={lang} />
      {n > 1 && <>
        <button onClick={() => setI((v) => (v - 1 + n) % n)} aria-label="Previous slide" className="absolute start-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-navy-800 shadow transition hover:bg-white"><ChevronLeft className="rtl:rotate-180" /></button>
        <button onClick={() => setI((v) => (v + 1) % n)} aria-label="Next slide" className="absolute end-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-navy-800 shadow transition hover:bg-white"><ChevronRight className="rtl:rotate-180" /></button>
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">{data!.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-2.5 rounded-full transition-all ${k === i % n ? 'w-6 bg-gold-500' : 'w-2.5 bg-white/70'}`} />)}</div></>}
    </div>
  )
}

export default function Home() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data: cats } = useCategories()
  const { data: branches } = useBranches()
  const { data: delivery } = useDelivery()
  const { data: install } = useInstallation()
  const { data: warranty } = useWarranty()
  const { data: why } = useHomeSections('why_')
  const { data: siteRating } = useSiteRating()
  const { data: latest } = useLatestReviews()

  return (
    <>
      <HeroSlider />

      {!!why?.length && (
        <section className="mx-auto max-w-7xl px-4 pt-10" aria-label={t('home.why')}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w) => (
              <div key={w.id} className="rounded-xl border border-line bg-surface p-5 text-center">
                <div className="mx-auto mb-3 h-1 w-10 rounded bg-gold-500" />
                <h3 className="font-bold text-navy-800">{pick(w as any, 'title', lang)}</h3>
                {pick(w as any, 'body', lang) && <p className="mt-2 text-sm text-ink/70">{pick(w as any, 'body', lang)}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <Section title={t('home.categories')}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cats?.filter((c) => !c.parent_id).map((c) => (
            <Link key={c.id} to={`/products?category=${c.slug}`} className="group rounded-xl border border-line bg-surface p-5 text-center font-semibold text-navy-800 transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:bg-white hover:shadow-lg">
              {c.image_url && <img src={c.image_url} alt="" loading="lazy" className="mx-auto mb-3 h-20 object-contain" />}
              {pick(c as any, 'name', lang)}
            </Link>
          ))}
        </div>
      </Section>

      <Section title={t('home.featured')} to="/products?featured=1"><ProductRow query={{ featured: true }} /></Section>
      <Section title={t('home.bestSellers')} to="/products?sort=popular"><ProductRow query={{ sort: 'popular' }} /></Section>
      <Section title={t('home.newArrivals')} to="/products?sort=newest"><ProductRow query={{ sort: 'newest' }} /></Section>
      <Section sale title={t('home.offers')} to="/products?discounted=1"><ProductRow query={{ onlyDiscounted: true }} /></Section>
      <Section title={t('home.acSection')} to="/products?category=air-conditioners"><ProductRow query={{ categorySlug: 'air-conditioners' }} /></Section>

      <Section title={`${t('home.delivery')} · ${t('home.installation')} · ${t('home.warranty')}`}>
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard title={t('home.delivery')}>
            {delivery?.length ? delivery.map((d) => (
              <p key={d.id} className="text-sm">{pick(d as any, 'city', lang)}{d.fee != null && ` — ${formatPrice(d.fee, lang)}`}
                {pick(d as any, 'conditions', lang) && <><br />{pick(d as any, 'conditions', lang)}</>}</p>)) : <Soon />}
          </InfoCard>
          <InfoCard title={t('home.installation')}>
            {install?.length ? install.map((x) => <p key={x.id} className="text-sm"><strong>{pick(x as any, 'title', lang)}</strong><br />{pick(x as any, 'description', lang)}</p>) : <Soon />}
          </InfoCard>
          <InfoCard title={t('home.warranty')}>
            {warranty?.length ? warranty.map((x) => <p key={x.id} className="text-sm"><strong>{pick(x as any, 'title', lang)}</strong><br />{pick(x as any, 'description', lang)}</p>) : <Soon />}
          </InfoCard>
        </div>
      </Section>

      {!!latest?.length && (
        <Section title={lang === 'ar' ? 'آراء العملاء' : 'Customer reviews'}>
          {siteRating && <p className="-mt-3 mb-4 flex items-center gap-2 text-sm text-ink/70"><Stars value={siteRating.avg_rating} size={18} /><strong>{siteRating.avg_rating.toFixed(1)}</strong> / 5 ({siteRating.review_count})</p>}
          <div className="grid gap-4 md:grid-cols-3">
            {latest.map((r) => (
              <figure key={r.id} className="rounded-xl border border-line bg-white p-5 transition hover:shadow-md">
                <Stars value={r.rating} />
                {r.comment && <blockquote className="mt-2 text-sm text-ink/80">{r.comment}</blockquote>}
                <figcaption className="mt-3 text-xs text-ink/60">{r.reviewer_name || (lang === 'ar' ? 'عميل' : 'Customer')}{r.products && <> — <Link to={`/products/${r.products.slug}`} className="text-gold-600 hover:underline">{pick(r.products as any, 'name', lang)}</Link></>}</figcaption>
              </figure>))}
          </div>
        </Section>
      )}

      <Section title={t('home.branches')}>
        <div className="grid gap-4 md:grid-cols-2">
          {branches?.map((b) => (
            <div key={b.id} className="rounded-xl border border-line p-5">
              <h3 className="flex items-center gap-2 font-semibold text-navy-800"><MapPin size={18} className="text-gold-600" />{pick(b as any, 'name', lang)}</h3>
              <p className="mt-2 text-sm text-ink/80">{pick(b as any, 'address', lang)}</p>
              <div className="mt-3 flex gap-3 text-sm">
                {b.phone && <a href={telLink(b.phone)} dir="ltr" className="text-navy-800 hover:underline">{b.phone}</a>}
                {b.maps_url
                  ? <a href={b.maps_url} target="_blank" rel="noopener noreferrer" className="font-medium text-gold-600 hover:underline">{t('common.directions')}</a>
                  : <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address_ar + ' حائل')}`} target="_blank" rel="noopener noreferrer" className="font-medium text-gold-600 hover:underline">{t('common.directions')}</a>}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
const InfoCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-2 rounded-xl border border-line bg-surface p-5"><h3 className="font-bold text-navy-800">{title}</h3>{children}</div>
)
const Soon = () => { const { t } = useTranslation(); return <p className="text-sm text-ink/60">{t('home.notConfigured')}</p> }
