import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClipboardList, MapPin, MessageCircle, Phone, ShoppingBag, Store, PackageCheck, Snowflake, Refrigerator, Tv, WashingMachine, Microwave, CookingPot, Zap, type LucideIcon } from 'lucide-react'
import { useBranches, useCategories, useHomeSections, useSettings } from '@/hooks/useQueries'
import { pick } from '@/utils/format'
import { telLink, whatsappLink } from '@/utils/phone'

// Only facts supplied by the owner. No invented history, statistics or promises.
const ICON: Record<string, LucideIcon> = { 'air-conditioners': Snowflake, refrigerators: Refrigerator, 'tvs-screens': Tv, 'washing-machines': WashingMachine, 'ovens-microwaves': Microwave, 'small-appliances': CookingPot }

export default function About() {
  const { i18n } = useTranslation(); const lang = i18n.language; const ar = lang === 'ar'
  const { data: branches } = useBranches()
  const { data: cats } = useCategories()
  const { data: why } = useHomeSections('why_')
  const { data: st } = useSettings()
  const phones = (st?.phone_numbers as string[] | undefined) ?? []
  const tiktok = st?.tiktok_url as string | undefined
  const steps: [LucideIcon, string, string][] = [
    [ShoppingBag, ar ? 'اختر منتجاتك' : 'Choose your products', ar ? 'تصفح الأقسام أو ابحث باسم المنتج أو رمزه، وأضف ما يناسبك إلى السلة.' : 'Browse the categories or search by name or SKU, then add what you like to the cart.'],
    [ClipboardList, ar ? 'أكمل الطلب' : 'Complete your order', ar ? 'أدخل بيانات التوصيل واختر طريقة الدفع المتاحة، وراجع ملخص الطلب قبل التأكيد.' : 'Enter your delivery details, pick an available payment method and review the summary before confirming.'],
    [PackageCheck, ar ? 'تابع طلبك' : 'Follow your order', ar ? 'بعد التسجيل تستطيع متابعة حالة طلباتك من حسابك.' : 'Once you have an account, you can follow your order status from it.'],
  ]
  return (
    <div>
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-gold-500/20 text-gold-400"><Store size={28} /></span>
          <h1 className="text-3xl font-bold md:text-4xl">{ar ? 'شركة دقة وإتقان التجارية للأجهزة الكهربائية' : 'Deqa & Etqan Trading Company for Electrical Appliances'}</h1>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-gold-500" />
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/80">{ar ? 'نبيع الأجهزة الكهربائية بالتجزئة وعبر الإنترنت في حائل، مع اهتمام خاص بالمكيفات.' : 'We sell electrical appliances in store and online in Hail, with a special focus on air conditioners.'}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/products" className="rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-900 transition hover:bg-gold-400">{ar ? 'تصفح المنتجات' : 'Browse products'}</Link>
            <Link to="/contact" className="rounded-full border border-white/40 px-6 py-3 font-semibold transition hover:bg-white/10">{ar ? 'تواصل معنا' : 'Contact us'}</Link>
          </div>
        </div>
      </section>

      {!!cats?.length && (
        <section className="mx-auto max-w-5xl px-4 pt-14">
          <Head>{ar ? 'ماذا نقدم' : 'What we offer'}</Head>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {cats.filter((c) => !c.parent_id).map((c) => { const I = ICON[c.slug] ?? Zap; return (
              <Link key={c.id} to={`/products?category=${c.slug}`} className="group flex items-center gap-3 rounded-xl border border-line bg-white p-4 font-medium text-navy-800 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-500 hover:shadow-md">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-navy-50 transition group-hover:bg-navy-800 group-hover:text-gold-400"><I size={22} strokeWidth={1.6} /></span>{pick(c as any, 'name', lang)}
              </Link>) })}
          </div>
        </section>
      )}

      {!!why?.length && (
        <section className="mt-14 bg-gradient-to-br from-navy-900 to-gold-400 py-12">
          <div className="mx-auto max-w-5xl px-4">
            <Head>{ar ? 'لماذا دقة وإتقان' : 'Why Deqa & Etqan'}</Head>
            <div className="grid gap-4 sm:grid-cols-2">
              {why.map((w) => <div key={w.id} className="rounded-xl border border-line bg-white p-5"><div className="mb-3 h-1 w-10 rounded bg-gold-500" /><h3 className="font-bold text-navy-800">{pick(w as any, 'title', lang)}</h3>{pick(w as any, 'body', lang) && <p className="mt-2 text-sm text-ink/70">{pick(w as any, 'body', lang)}</p>}</div>)}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-5xl px-4 pt-14">
        <Head>{ar ? 'كيف تطلب' : 'How to order'}</Head>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map(([I, t, d], i) => (
            <div key={t} className="relative rounded-xl border border-line bg-white p-6 text-center shadow-sm">
              <span className="absolute -top-3 start-4 grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-sm font-bold text-navy-900">{i + 1}</span>
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-navy-50 text-navy-800"><I size={26} strokeWidth={1.6} /></span>
              <h3 className="font-bold text-navy-800">{t}</h3><p className="mt-2 text-sm text-ink/70">{d}</p>
            </div>))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-14">
        <Head>{ar ? 'فروعنا' : 'Our branches'}</Head>
        <div className="grid gap-4 md:grid-cols-2">
          {branches?.map((b) => (
            <div key={b.id} className="rounded-xl border border-line bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 font-semibold text-navy-800"><MapPin size={18} className="text-gold-600" />{pick(b as any, 'name', lang)}</h3>
              <p className="mt-2 text-sm text-ink/80">{pick(b as any, 'address', lang)}</p>
              <a href={b.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address_ar + ' حائل')}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-gold-600 hover:underline">{ar ? 'الاتجاهات' : 'Directions'}</a>
            </div>))}
        </div>
      </section>

      <section className="mt-14 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 py-12 text-center text-white">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold">{ar ? 'تواصل معنا' : 'Get in touch'}</h2>
          <div className="mx-auto mt-2 h-1 w-14 rounded bg-gold-500" />
          <div className="mt-6 flex flex-col items-center gap-3">
            {phones.map((p) => (
              <div key={p} dir="ltr" className="flex flex-wrap items-center justify-center gap-3">
                <a href={telLink(p)} className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 font-semibold text-navy-900 transition hover:bg-gold-400"><Phone size={16} />{p}</a>
                <a href={whatsappLink(p)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 font-semibold text-white transition hover:brightness-110"><MessageCircle size={16} />WhatsApp</a>
              </div>))}
            {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer" className="mt-2 text-sm text-gold-400 hover:underline">TikTok</a>}
          </div>
        </div>
      </section>
    </div>
  )
}
const Head = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-6"><h2 className="text-2xl font-bold text-navy-800">{children}</h2><div className="mt-2 h-1 w-14 rounded bg-gold-500" /></div>
)
