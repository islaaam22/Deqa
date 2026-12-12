import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Wordmark } from '@/components/ui/Wordmark'
import { useBranches, useSettings } from '@/hooks/useQueries'
import { pick } from '@/utils/format'
import { telLink, whatsappLink } from '@/utils/phone'

const WhatsAppIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
)
const TikTokIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
)
const LinkedInIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
)
const social = 'grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition hover:-translate-y-0.5 hover:border-gold-500 hover:bg-gold-500 hover:text-navy-900'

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
            <li key={p} dir="ltr" className="flex items-center gap-3 ltr:justify-start rtl:justify-end">
              <a href={telLink(p)} className="hover:text-gold-400">{p}</a>
              <a href={whatsappLink(p)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${p}`} className="text-[#25D366] transition hover:scale-110"><WhatsAppIcon size={18} /></a>
            </li>))}</ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">{t('footer.followUs')}</h3>
          <div className="flex gap-3">
            {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok" className={social}><TikTokIcon /></a>}
            {phones[0] && <a href={whatsappLink(phones[0])} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp" className={social}><WhatsAppIcon /></a>}
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-gold-400">{t('nav.about')}</Link></li>
            <li><Link to="/contact" className="hover:text-gold-400">{t('nav.contact')}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} {lang === 'ar' ? 'شركة دقة وإتقان التجارية للأجهزة الكهربائية' : 'Deqa & Etqan Trading Company'} — {t('footer.rights')}</div>
      <div dir="ltr" className="flex items-center justify-center gap-3 border-t border-white/10 px-4 py-3 text-xs text-white/60">
        <span>Created by <strong className="text-white/90">Eslam Ahmed</strong></span>
        <a href="https://www.linkedin.com/in/eslam-ahmed-2aa726318" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="grid h-7 w-7 place-items-center rounded-full border border-white/20 transition hover:border-gold-500 hover:text-gold-400"><LinkedInIcon /></a>
        <a href="https://wa.me/201019985890" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp" className="grid h-7 w-7 place-items-center rounded-full border border-white/20 transition hover:border-[#25D366] hover:text-[#25D366]"><WhatsAppIcon size={14} /></a>
      </div>
    </footer>
  )
}
