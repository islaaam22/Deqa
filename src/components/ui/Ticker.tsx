import { useTranslation } from 'react-i18next'
import { useHomeSections } from '@/hooks/useQueries'
import { pick } from '@/utils/format'

// A moving news-style tape. Messages come from Admin > Home sections (keys starting with "ticker_");
// "title" is the message and "body" is the small label shown before it.
export function Ticker() {
  const { i18n } = useTranslation()
  const lang = i18n.language
  const { data } = useHomeSections('ticker_')
  if (!data?.length) return null
  const items = [...data, ...data] // repeated so a short list still fills a wide screen
  const track = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex flex-none items-center">
      {items.map((it, i) => (
        <li key={i} className="flex flex-none items-center gap-3 pe-8 ps-0">
          {pick(it as any, 'body', lang) && <span className="rounded-md bg-gold-500 px-3 py-1 text-xs font-extrabold tracking-wide text-navy-900">{pick(it as any, 'body', lang)}</span>}
          <span className="whitespace-nowrap text-sm font-semibold text-white">{pick(it as any, 'title', lang)}</span>
          <span className="text-gold-500" aria-hidden="true">◆</span>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="ticker overflow-hidden border-y border-gold-500/40 bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 py-2.5" role="region" aria-label={lang === 'ar' ? 'شريط الأخبار' : 'News ticker'}>
      <div className="ticker-run flex w-max">{track(false)}{track(true)}</div>
    </div>
  )
}
