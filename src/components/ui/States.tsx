import { useTranslation } from 'react-i18next'
export function Loading() {
  const { t } = useTranslation()
  return <div role="status" className="py-12 text-center text-sm text-ink/60">{t('common.loading')}</div>
}
export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="py-10 text-center">
      <p className="text-sm text-red-700">{t('common.error')}</p>
      {onRetry && <button onClick={onRetry} className="mt-3 rounded-lg border border-navy-800 px-4 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50">{t('common.retry')}</button>}
    </div>
  )
}
export function Empty({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-line bg-surface py-10 text-center text-sm text-ink/60">{text}</div>
}
