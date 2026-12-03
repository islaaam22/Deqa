import { useTranslation } from 'react-i18next'
export default function Placeholder({ title }: { title: string }) {
  const { t } = useTranslation()
  return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-2xl font-bold text-navy-800">{title}</h1><p className="mt-3 text-sm text-ink/60">{t('home.notConfigured')}</p></div>
}
