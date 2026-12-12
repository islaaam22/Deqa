import { Link } from 'react-router-dom'
import { pick } from '@/utils/format'

export interface BannerStyle {
  title_ar?: string | null; title_en?: string | null; description_ar?: string | null; description_en?: string | null
  button_text_ar?: string | null; button_text_en?: string | null; link_url?: string | null
  image_url?: string | null; mobile_image_url?: string | null
  text_color?: string | null; overlay_color?: string | null; overlay_opacity?: number | string | null
  button_bg?: string | null; button_text_color?: string | null; text_align?: string | null
}
const HEX = /^#[0-9a-fA-F]{6}$/
const hex = (v: string | null | undefined, fallback: string) => (v && HEX.test(v) ? v : fallback)
const ALIGN: Record<string, string> = { start: 'items-start text-start', center: 'items-center text-center', end: 'items-end text-end' }

// One banner. Used by the homepage slider and by the live preview in the admin.
export function BannerSlide({ b, lang, variant = 'hero' }: { b: BannerStyle; lang: string; variant?: 'hero' | 'promo' }) {
  const text = hex(b.text_color, '#FFFFFF')
  const opacity = Math.min(90, Math.max(0, Number(b.overlay_opacity ?? 35) || 0)) / 100
  const align = ALIGN[b.text_align ?? 'start'] ?? ALIGN.start
  const title = pick(b as any, 'title', lang)
  const desc = pick(b as any, 'description', lang)
  const btn = pick(b as any, 'button_text', lang)
  const external = b.link_url?.startsWith('http')
  const btnStyle = { backgroundColor: hex(b.button_bg, '#C8AD65'), color: hex(b.button_text_color, '#0D1D35') }
  const btnClass = 'mt-5 inline-block rounded-lg px-6 py-3 font-semibold shadow transition hover:brightness-110 active:scale-95'
  return (
    <div className={variant === 'promo' ? 'relative h-44 overflow-hidden rounded-2xl bg-navy-800 shadow-xl sm:h-64 md:h-[340px]' : 'relative h-64 overflow-hidden bg-navy-800 md:h-[420px]'}>
      {b.image_url && (
        <picture>
          {b.mobile_image_url && <source media="(max-width: 640px)" srcSet={b.mobile_image_url} />}
          <img src={b.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
      )}
      <div className="absolute inset-0" style={{ backgroundColor: hex(b.overlay_color, '#142B4C'), opacity }} aria-hidden="true" />
      <div className="relative mx-auto flex h-full max-w-7xl items-center px-4 sm:px-14">
        <div className={`flex w-full flex-col ${align}`}>
          <div className="max-w-xl" style={{ color: text }}>
            {title && (variant === 'promo' ? <h2 className="text-2xl font-bold md:text-4xl">{title}</h2> : <h1 className="text-3xl font-bold md:text-5xl">{title}</h1>)}
            {desc && <p className="mt-3 text-base md:text-lg" style={{ opacity: 0.92 }}>{desc}</p>}
            {b.link_url && btn && (external
              ? <a href={b.link_url} className={btnClass} style={btnStyle}>{btn}</a>
              : <Link to={b.link_url} className={btnClass} style={btnStyle}>{btn}</Link>)}
          </div>
        </div>
      </div>
    </div>
  )
}
