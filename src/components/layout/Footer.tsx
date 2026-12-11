import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Wordmark } from '@/components/ui/Wordmark'
import { useBranches, useSettings } from '@/hooks/useQueries'
import { pick } from '@/utils/format'
import { telLink, whatsappLink } from '@/utils/phone'

export function Footer() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data: branches } = useBranches()
  const { data: s } = useSettings()
  const phones = (s?.phone_numbers as string[] | undefined) ?? []
  const tiktok = s?.tiktok_url as string | undefined
  return (
    <footer className="mt-16 bg-navy-900 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div><Wordmark light /><p className="mt-3 text-sm">{lang === 'ar' ? 'حائل، المملكة العربية السعودية' : 'Hail, Saudi Arabia'}</p></div>
        <div>
          <h3 className="mb-3 font-semibold text-white">{t('home.branches')}</h3>
          <ul className="space-y-2 text-sm">{branches?.map((b) => <li key={b.id}><strong className="text-white">{pick(b as any, 'name', lang)}</strong><br />{pick(b as any, 'address', lang)}</li>)}</ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">{t('footer.contactUs')}</h3>
          <ul className="space-y-2 text-sm">{phones.map((p) => (
            <li key={p} dir="ltr" className="flex gap-3 ltr:justify-start rtl:justify-end">
              <a href={telLink(p)} className="hover:text-gold-400">{p}</a>
              <a href={whatsappLink(p)} target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline">WhatsApp</a>
            </li>))}</ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">{t('footer.followUs')}</h3>
          {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer" className="text-sm hover:text-gold-400">TikTok</a>}
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-gold-400">{t('nav.about')}</Link></li>
            <li><Link to="/contact" className="hover:text-gold-400">{t('nav.contact')}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} {lang === 'ar' ? 'شركة دقة وإتقان التجارية للأجهزة الكهربائية' : 'Deqa & Etqan Trading Company'} — {t('footer.rights')}</div>
      <div className="border-t border-white/10 px-4 py-3 text-center text-xs text-white/60">
        <span>{lang === 'ar' ? 'تصميم وتطوير: ' : 'Designed & developed by: '}<strong className="text-white/90">{lang === 'ar' ? 'إسلام أحمد' : 'Islam Ahmed'}</strong></span>
        <span className="mx-2">·</span>
        <a href="https://www.linkedin.com/in/eslam-ahmed-2aa726318" target="_blank" rel="noopener noreferrer" className="hover:text-gold-400">LinkedIn</a>
        <span className="mx-2">·</span>
        <a href="https://wa.me/201019985890" target="_blank" rel="noopener noreferrer" dir="ltr" className="hover:text-gold-400">WhatsApp 01019985890</a>
      </div>
    </footer>
  )
}
