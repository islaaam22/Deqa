import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
// Logo file: public/logo.png (512px) and public/logo-128.png. To change the logo, replace those files.
export function Wordmark({ light = false }: { light?: boolean }) {
  const { i18n } = useTranslation()
  const ar = i18n.language === 'ar'
  return (
    <Link to="/" className="flex items-center gap-3" aria-label={ar ? 'دقة وإتقان' : 'Deqa & Etqan'}>
      <img src="/logo-128.png" srcSet="/logo-128.png 1x, /logo.png 2x" width={52} height={52} alt="" className="h-[52px] w-[52px] rounded-full shadow-sm" />
      <span className="leading-tight">
        <span className={`block text-lg font-bold ${light ? 'text-white' : 'text-navy-800'}`}>{ar ? 'دقة وإتقان' : 'Deqa & Etqan'}</span>
        <span className={`block text-xs ${light ? 'text-white/70' : 'text-ink/60'}`}>{ar ? 'للأجهزة الكهربائية' : 'Electrical Appliances'}</span>
      </span>
    </Link>
  )
}
