import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { supabase } from '@/lib/supabase'
import { useBranches, useSettings } from '@/hooks/useQueries'
import { SA_PHONE_REGEX, telLink, whatsappLink } from '@/utils/phone'
import { pick } from '@/utils/format'

export default function Contact() {
  const { t, i18n } = useTranslation(); const lang = i18n.language; const ar = lang === 'ar'
  const { data: s } = useSettings(); const { data: branches } = useBranches()
  const [done, setDone] = useState(false); const [err, setErr] = useState(false)
  const schema = z.object({ name: z.string().trim().min(2, t('validation.name')).max(120), phone: z.union([z.literal(''), z.string().regex(SA_PHONE_REGEX, t('validation.phone'))]), email: z.union([z.literal(''), z.email(t('validation.email'))]), message: z.string().trim().min(5, t('validation.required')).max(3000) })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema) })
  const phones = (s?.phone_numbers as string[] | undefined) ?? []
  const f = 'w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-navy-800'
  const E = ({ k }: { k: keyof F }) => errors[k] ? <p role="alert" className="mt-1 text-xs text-red-700">{String(errors[k]?.message)}</p> : null
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2">
      <div className="space-y-5"><h1 className="text-2xl font-bold text-navy-800">{t('nav.contact')}</h1>
        <ul className="space-y-2 text-sm">{phones.map((p) => <li key={p} dir="ltr" className="flex gap-4 ltr:justify-start rtl:justify-end"><a href={telLink(p)} className="font-medium text-navy-800">{p}</a><a href={whatsappLink(p)} target="_blank" rel="noopener noreferrer" className="text-[#128C7E] hover:underline">WhatsApp</a></li>)}</ul>
        {branches?.map((b) => <p key={b.id} className="text-sm"><strong>{pick(b as any, 'name', lang)}</strong><br />{pick(b as any, 'address', lang)}</p>)}
        {typeof s?.tiktok_url === 'string' && <a href={s.tiktok_url} target="_blank" rel="noopener noreferrer" className="text-sm text-gold-600 hover:underline">TikTok</a>}
      </div>
      <form noValidate className="space-y-3" onSubmit={handleSubmit(async (v) => {
        setErr(false); const { error } = await supabase.from('contact_messages').insert({ name: v.name, phone: v.phone || null, email: v.email || null, message: v.message })
        if (error) setErr(true); else { setDone(true); reset() } })}>
        <div><label className="mb-1 block text-sm">{t('auth.fullName')}<span className="text-red-600" aria-hidden="true"> *</span></label><input className={f} {...register('name')} /><E k="name" /></div>
        <div className="grid gap-3 sm:grid-cols-2"><div><label className="mb-1 block text-sm">{t('auth.phone')}</label><input dir="ltr" className={f} {...register('phone')} /><E k="phone" /></div>
          <div><label className="mb-1 block text-sm">{t('auth.email')}</label><input dir="ltr" className={f} {...register('email')} /><E k="email" /></div></div>
        <div><label className="mb-1 block text-sm">{ar ? 'رسالتك' : 'Message'}<span className="text-red-600" aria-hidden="true"> *</span></label><textarea rows={5} className={f} {...register('message')} /><E k="message" /></div>
        {err && <p role="alert" className="text-sm text-red-700">{t('common.error')}</p>}{done && <p role="status" className="text-sm text-emerald-700">{ar ? 'تم إرسال رسالتك' : 'Message sent'}</p>}
        <button disabled={isSubmitting} className="rounded-lg bg-navy-800 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60">{ar ? 'إرسال' : 'Send'}</button>
      </form>
    </div>
  )
}
