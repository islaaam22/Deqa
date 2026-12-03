import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/services/auth'
import { SA_PHONE_REGEX } from '@/utils/phone'

type Mode = 'login' | 'register' | 'forgot'

export default function Auth({ mode }: { mode: Mode }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const nav = useNavigate()
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const schema = z.object({
    email: z.email(t('validation.email')),
    password: mode === 'forgot' ? z.string().optional() : z.string().min(8, t('validation.min8')),
    fullName: mode === 'register' ? z.string().trim().min(2, t('validation.name')) : z.string().optional(),
    phone: mode === 'register' ? z.string().regex(SA_PHONE_REGEX, t('validation.phone')) : z.string().optional(),
  })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema) })
  if (user && mode !== 'forgot') return <Navigate to="/account" replace />

  const onSubmit = async (v: F) => {
    setErr(null); setMsg(null)
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: v.email, password: v.password! })
      if (error) return setErr(error.message)
      nav('/account')
    } else if (mode === 'register') {
      const { data, error } = await supabase.auth.signUp({ email: v.email, password: v.password!, options: { data: { full_name: v.fullName }, emailRedirectTo: `${location.origin}/account` } })
      if (error) return setErr(error.message)
      if (data.user && v.phone) await supabase.from('profiles').update({ phone: v.phone }).eq('id', data.user.id)
      data.session ? nav('/account') : setMsg(t('auth.checkEmail'))
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(v.email, { redirectTo: `${location.origin}/account` })
      error ? setErr(error.message) : setMsg(t('auth.resetSent'))
    }
  }
  const field = 'w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-navy-800'
  const Err = ({ k }: { k: keyof F }) => errors[k] ? <p role="alert" className="mt-1 text-xs text-red-700">{String(errors[k]?.message)}</p> : null
  const title = mode === 'login' ? t('common.login') : mode === 'register' ? t('common.register') : t('auth.forgot')

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold text-navy-800">{title}</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {mode === 'register' && <>
          <div><label className="mb-1 block text-sm">{t('auth.fullName')}<span className="text-red-600" aria-hidden="true"> *</span></label><input className={field} {...register('fullName')} /><Err k="fullName" /></div>
          <div><label className="mb-1 block text-sm">{t('auth.phone')}<span className="text-red-600" aria-hidden="true"> *</span></label><input dir="ltr" inputMode="tel" className={field} {...register('phone')} /><Err k="phone" /></div>
        </>}
        <div><label className="mb-1 block text-sm">{t('auth.email')}<span className="text-red-600" aria-hidden="true"> *</span></label><input dir="ltr" type="email" autoComplete="email" className={field} {...register('email')} /><Err k="email" /></div>
        {mode !== 'forgot' && <div><label className="mb-1 block text-sm">{t('auth.password')}<span className="text-red-600" aria-hidden="true"> *</span></label><input dir="ltr" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className={field} {...register('password')} /><Err k="password" /></div>}
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        {msg && <p role="status" className="text-sm text-emerald-700">{msg}</p>}
        <button disabled={isSubmitting} className="w-full rounded-lg bg-navy-800 py-3 font-semibold text-white hover:bg-navy-700 disabled:opacity-60">{mode === 'forgot' ? t('auth.sendReset') : title}</button>
      </form>
      <div className="mt-5 space-y-2 text-center text-sm">
        {mode === 'login' && <><Link to="/forgot-password" className="text-gold-600 hover:underline">{t('auth.forgot')}</Link><p>{t('auth.noAccount')} <Link to="/register" className="font-medium text-navy-800 hover:underline">{t('common.register')}</Link></p></>}
        {mode === 'register' && <p>{t('auth.haveAccount')} <Link to="/login" className="font-medium text-navy-800 hover:underline">{t('common.login')}</Link></p>}
      </div>
    </div>
  )
}
