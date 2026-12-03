import { useState } from 'react'
import { MessageCircle, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSettings } from '@/hooks/useQueries'
import { whatsappLink } from '@/utils/phone'

export function WhatsAppButton() {
  const { t } = useTranslation()
  const { data } = useSettings()
  const [open, setOpen] = useState(false)
  const numbers = (data?.whatsapp_numbers as string[] | undefined) ?? []
  if (!numbers.length) return null
  return (
    <div className="fixed bottom-5 end-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-60 rounded-xl border border-line bg-white p-2 shadow-lg">
          {numbers.map((n) => (
            <a key={n} href={whatsappLink(n)} target="_blank" rel="noopener noreferrer" dir="ltr"
               className="block rounded-lg px-3 py-2 text-sm font-medium text-navy-800 hover:bg-surface">{n}</a>
          ))}
        </div>
      )}
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={t('common.whatsapp')}
              className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105">
        {open ? <X /> : <MessageCircle />}
      </button>
    </div>
  )
}
