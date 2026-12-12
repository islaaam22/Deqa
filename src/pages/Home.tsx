import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, MapPin, Snowflake, Refrigerator, Tv, WashingMachine, Microwave, CookingPot, Zap, Phone, MessageCircle, type LucideIcon } from 'lucide-react'
import { BannerSlide } from '@/components/ui/BannerSlide'
import { ScrollRow } from '@/components/ui/ScrollRow'
import { Stars } from '@/components/ui/Stars'
import { Ticker } from '@/components/ui/Ticker'
import { useSettings, useLatestReviews, useSiteRating, useHomeSections, useBanners, useBranches, useCategories, useDelivery, useInstallation, useProducts, useWarranty } from '@/hooks/useQueries'
import { ProductCard, ProductCardCompact } from '@/components/ui/ProductCard'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { pick, formatPrice } from '@/utils/format'
import { telLink, whatsappLink } from '@/utils/phone'
import type { ProductQuery } from '@/services/catalog'

type Tone = 'white' | 'gray' | 'navy' | 'sale'
const TONES: Record<Tone, string> = { white: '', gray: 'bg-surface', navy: 'bg-gradient-to-b from-navy-50 to-white', sale: 'border-y border-sale/20 bg-gradient-to-b from-sale-50 to-white' }
function Section({ title, to, children, tone = 'white', sub }: { title: string; to?: string; children: React.ReactNode; tone?: Tone; sub?: string }) {
  const { t } = useTranslation()
  const sale = tone === 'sale'
  return (
    <div className={`mt-10 pb-12 pt-2 ${TONES[tone]}`}>
      <section className="mx-auto max-w-7xl px-4 pt-8">
        <div className="mb-6 flex items-end justify-between gap-3">
          <div>
            <h2 className={`flex items-center gap-2 text-2xl font-bold ${sale ? 'text-sale' : 'text-navy-800'}`}>{sale && <span className="rounded bg-sale px-2 py-0.5 text-sm text-white">%</span>}{title}</h2>
            {sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}
            <div className={`mt-2 h-1 w-14 rounded ${sale ? 'bg-sale' : 'bg-gold-500'}`} />
          </div>
          {to && <Link to={to} className="btn-outline btn-sm flex-none">{t('common.viewAll')}</Link>}
        </div>
        {children}
      </section>
    </div>
  )
}

const CAT_ICON: Record<string, LucideIcon> = { 'air-conditioners': Snowflake, refrigerators: Refrigerator, 'tvs-screens': Tv, 'washing-machines': WashingMachine, 'ovens-microwaves': Microwave, 'small-appliances': CookingPot, 'vacuum-cleaners': Zap }

// Four different ways to show products so the sections don't all look the same.
function ProductRow({ query, variant }: { query: ProductQuery; variant: 'row' | 'ranked' | 'grid' | 'compact' }) {
  const { t } = useTranslation()
  const size = variant === 'grid' ? 8 : variant === 'compact' ? 6 : 10
  const { data, isLoading, isError, refetch } = useProducts({ pageSize: size, ...query })
  if (isLoading) return <Loading />
  if (isError) return <ErrorState onRetry={refetch} />
  if (!data?.items.length) return <Empty text={t('home.emptySection')} />
  if (variant === 'grid') return <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{data.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
  if (variant === 'compact') return <div className="grid gap-4 md:grid-cols-2">{data.items.map((p) => <ProductCardCompact key={p.id} p={p} />)}</div>
  if (variant === 'ranked') return (
    <ScrollRow>{data.items.map((p, i) => (
      <div key={p.id} className="relative w-[46%] flex-none snap-start pt-5 sm:w-[31%] lg:w-[23.5%]">
        <span className="absolute start-1/2 top-0 z-10 grid h-10 min-w-10 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-b from-gold-400 to-gold-600 px-2 text-lg font-extrabold text-navy-900 shadow-lg ring-4 ring-surface">{i + 1}</span>
        <ProductCard p={p} />
      </div>))}
    </ScrollRow>)
  return <ScrollRow>{data.items.map((p) => <div key={p.id} className="w-[46%] flex-none snap-start sm:w-[31%] lg:w-[23.5%]"><ProductCard p={p} /></div>)}</ScrollRow>
}

// One banner from the admin (placement "hero"): the brand banner. Only the first active one is shown.
function Hero() {
  const { i18n } = useTranslation()
  const { data } = useBanners('hero')
  if (!data?.length) return null
  return <BannerSlide b={data[0]} lang={i18n.language} />
}

// Banner(s) between sections (placement "promo_strip"): rounded, with arrows and dots when there are several.
function PromoBanner() {
  const { i18n } = useTranslation()
  const lang = i18n.language
  const { data } = useBanners('promo_strip')
  const [i, setI] = useState(0)
  const n = data?.length ?? 0
  useEffect(() => { if (n < 2) return; const t = setInterval(() => setI((v) => (v + 1) % n), 6000); return () => clearInterval(t) }, [n])
  if (!n) return null
  const b = data![i % n]
  return (
    <section className="mx-auto mt-12 max-w-7xl px-4" aria-label="Promotion">
      <div className="relative">
        <BannerSlide b={b} lang={lang} variant="promo" />
        {n > 1 && <>
          <button onClick={() => setI((v) => (v - 1 + n) % n)} aria-label="Previous" className="absolute start-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-navy-800/90 text-white shadow-lg ring-2 ring-gold-500/60 transition hover:bg-navy-700"><ChevronLeft className="rtl:rotate-180" /></button>
          <button onClick={() => setI((v) => (v + 1) % n)} aria-label="Next" className="absolute end-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-navy-800/90 text-white shadow-lg ring-2 ring-gold-500/60 transition hover:bg-navy-700"><ChevronRight className="rtl:rotate-180" /></button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">{data!.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-2 rounded-full transition-all ${k === i % n ? 'w-8 bg-gold-500' : 'w-2 bg-white/70'}`} />)}</div></>}
      </div>
    </section>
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
  const ar = lang === 'ar'

  const info: [string, React.ReactNode][] = []
  if (delivery?.length) info.push([t('home.delivery'), delivery.map((d) => <p key={d.id} className="text-sm">{pick(d as any, 'city', lang)}{d.fee != null && ` — ${formatPrice(d.fee, lang)}`}{pick(d as any, 'conditions', lang) && <><br />{pick(d as any, 'conditions', lang)}</>}</p>)])
  if (install?.length) info.push([t('home.installation'), install.map((x) => <p key={x.id} className="text-sm"><strong>{pick(x as any, 'title', lang)}</strong><br />{pick(x as any, 'description', lang)}</p>)])
  if (warranty?.length) info.push([t('home.warranty'), warranty.map((x) => <p key={x.id} className="text-sm"><strong>{pick(x as any, 'title', lang)}</strong><br />{pick(x as any, 'description', lang)}</p>)])

  return (
    <>
      <Hero />
      <Ticker />

      <Section tone="sale" title={t('home.offers')} to="/products?discounted=1"><ProductRow variant="grid" query={{ onlyDiscounted: true }} /></Section>

      {!!why?.length && (
        <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700" aria-label={t('home.why')}>
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w) => (
              <div key={w.id} className="rounded-xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur transition hover:-translate-y-1 hover:border-gold-500/60">
                <div className="mx-auto mb-3 h-1 w-10 rounded bg-gold-500" />
                <h3 className="font-bold text-white">{pick(w as any, 'title', lang)}</h3>
                {pick(w as any, 'body', lang) && <p className="mt-2 text-sm text-white/70">{pick(w as any, 'body', lang)}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <Section title={t('home.categories')}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cats?.filter((c) => !c.parent_id).map((c) => {
            const Icon = CAT_ICON[c.slug] ?? Zap
            return (
              <Link key={c.id} to={`/products?category=${c.slug}`} className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 text-center font-semibold text-navy-800 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-xl">
                <span className="absolute inset-x-0 top-0 h-1 origin-center scale-x-0 bg-gold-500 transition duration-300 group-hover:scale-x-100" />
                {c.image_url
                  ? <img src={c.image_url} alt="" loading="lazy" className="mx-auto mb-3 h-20 object-contain" />
                  : <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-navy-50 text-navy-800 transition group-hover:bg-navy-800 group-hover:text-gold-400"><Icon size={30} strokeWidth={1.6} /></span>}
                {pick(c as any, 'name', lang)}
              </Link>
            )
          })}
        </div>
      </Section>

      <Section title={t('home.featured')} to="/products?featured=1"><ProductRow variant="row" query={{ featured: true }} /></Section>
      <Section tone="gray" title={t('home.bestSellers')} to="/products?sort=popular"><ProductRow variant="ranked" query={{ sort: 'popular' }} /></Section>

      <PromoBanner />

      <Section title={t('home.newArrivals')} to="/products?sort=newest" sub={ar ? 'أحدث ما وصل إلى المتجر' : 'The latest to reach the store'}><ProductRow variant="compact" query={{ sort: 'newest' }} /></Section>

      {!!info.length && (
        <Section tone="gray" title={info.map(([k]) => k).join(' · ')}>
          <div className={`grid gap-4 ${info.length >= 3 ? 'md:grid-cols-3' : info.length === 2 ? 'md:grid-cols-2' : ''}`}>
            {info.map(([k, body]) => <InfoCard key={k} title={k}>{body}</InfoCard>)}
          </div>
        </Section>
      )}

      {!!latest?.length && (
        <Section title={ar ? 'آراء العملاء' : 'Customer reviews'}>
          {siteRating && <p className="-mt-3 mb-4 flex items-center gap-2 text-sm text-ink/70"><Stars value={siteRating.avg_rating} size={18} /><strong>{siteRating.avg_rating.toFixed(1)}</strong> / 5 ({siteRating.review_count})</p>}
          <div className="grid gap-4 md:grid-cols-3">
            {latest.map((r) => (
              <figure key={r.id} className="rounded-xl border border-line bg-white p-5 transition hover:shadow-md">
                <Stars value={r.rating} />
                {r.comment && <blockquote className="mt-2 text-sm text-ink/80">{r.comment}</blockquote>}
                <figcaption className="mt-3 text-xs text-ink/60">{r.reviewer_name || (ar ? 'عميل' : 'Customer')}{r.products && <> — <Link to={`/products/${r.products.slug}`} className="text-gold-600 hover:underline">{pick(r.products as any, 'name', lang)}</Link></>}</figcaption>
              </figure>))}
          </div>
        </Section>
      )}

      <ContactBand />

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

function ContactBand() {
  const { i18n } = useTranslation(); const ar = i18n.language === 'ar'
  const { data: st } = useSettings()
  const phone = (st?.phone_numbers as string[] | undefined)?.[0]
  if (!phone) return null
  return (
    <div className="mt-12 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-10 text-center md:flex-row md:justify-between md:text-start">
        <div>
          <h2 className="text-2xl font-bold text-white">{ar ? 'تحتاج مساعدة في اختيار جهازك؟' : 'Need help choosing your appliance?'}</h2>
          <p className="mt-2 text-white/75">{ar ? 'تواصل معنا بالاتصال أو واتساب.' : 'Reach us by phone or WhatsApp.'}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={telLink(phone)} dir="ltr" className="btn-gold px-6 py-3"><Phone size={18} />{phone}</a>
          <a href={whatsappLink(phone)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-110"><MessageCircle size={18} />{ar ? 'واتساب' : 'WhatsApp'}</a>
        </div>
      </div>
    </div>
  )
}
const InfoCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-2 rounded-xl border border-line bg-white p-5 shadow-sm"><h3 className="font-bold text-navy-800">{title}</h3>{children}</div>
)
