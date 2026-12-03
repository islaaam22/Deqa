import { useTranslation } from 'react-i18next'
import { useBranches } from '@/hooks/useQueries'
import { pick } from '@/utils/format'
// Only facts supplied by the owner. No invented history, statistics or promises.
export default function About() {
  const { i18n } = useTranslation(); const lang = i18n.language; const ar = lang === 'ar'
  const { data: branches } = useBranches()
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-bold text-navy-800">{ar ? 'شركة دقة وإتقان التجارية للأجهزة الكهربائية' : 'Deqa & Etqan Trading Company for Electrical Appliances'}</h1>
      <p className="mt-4 text-ink/80">{ar ? 'نبيع الأجهزة الكهربائية بالتجزئة وعبر الإنترنت في حائل، مع اهتمام خاص بالمكيفات.' : 'We sell electrical appliances in store and online in Hail, with a special focus on air conditioners.'}</p>
      <h2 className="mt-8 font-bold text-navy-800">{ar ? 'فروعنا' : 'Our branches'}</h2>
      <ul className="mt-2 space-y-2 text-sm">{branches?.map((b) => <li key={b.id}><strong>{pick(b as any, 'name', lang)}</strong> — {pick(b as any, 'address', lang)}</li>)}</ul>
    </div>
  )
}
