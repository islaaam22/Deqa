import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/services/auth'
import * as acc from '@/services/account'
import { getProducts } from '@/services/catalog'
import { setLanguage, type Lang } from '@/i18n'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { ProductCard } from '@/components/ui/ProductCard'
import { useWishlist } from '@/hooks/useWishlist'
import { SA_PHONE_REGEX } from '@/utils/phone'
import { formatDate, formatPrice } from '@/utils/format'

const field = 'w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-navy-800'
const btn = 'rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60'
const ST: Record<string, [string, string]> = {
  pending: ['قيد المراجعة', 'Pending'], confirmed: ['مؤكد', 'Confirmed'], processing: ['قيد التجهيز', 'Processing'], shipped: ['تم الشحن', 'Shipped'],
  delivered: ['تم التسليم', 'Delivered'], completed: ['مكتمل', 'Completed'], cancelled: ['ملغي', 'Cancelled'],
  paid: ['مدفوع', 'Paid'], failed: ['فشل', 'Failed'], cod_pending: ['الدفع عند الاستلام', 'Cash on delivery'], awaiting_verification: ['بانتظار التحقق', 'Awaiting verification'], refunded: ['مسترد', 'Refunded'],
}
export const useStatus = () => { const { i18n } = useTranslation(); return (k: string) => ST[k]?.[i18n.language === 'ar' ? 0 : 1] ?? k }

function Profile() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['profile', user!.id], queryFn: () => acc.getProfile(user!.id) })
  const schema = z.object({ full_name: z.string().trim().min(2, t('validation.name')), phone: z.union([z.literal(''), z.string().regex(SA_PHONE_REGEX, t('validation.phone'))]), lang: z.enum(['ar', 'en']) })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema) })
  useEffect(() => { if (data) reset({ full_name: data.full_name ?? '', phone: data.phone ?? '', lang: data.preferred_language }) }, [data, reset])
  const [msg, setMsg] = useState(''); const [pw, setPw] = useState(''); const [pwMsg, setPwMsg] = useState('')
  const ar = i18n.language === 'ar'
  if (isLoading) return <Loading />
  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit(async (v) => { await acc.updateProfile(user!.id, { full_name: v.full_name, phone: v.phone || null, preferred_language: v.lang }); setLanguage(v.lang as Lang); qc.invalidateQueries({ queryKey: ['profile'] }); setMsg(ar ? 'تم الحفظ' : 'Saved') })} className="max-w-md space-y-3" noValidate>
        <div><label className="mb-1 block text-sm">{t('auth.fullName')}</label><input className={field} {...register('full_name')} />{errors.full_name && <p role="alert" className="text-xs text-red-700">{errors.full_name.message}</p>}</div>
        <div><label className="mb-1 block text-sm">{t('auth.phone')}</label><input dir="ltr" className={field} {...register('phone')} />{errors.phone && <p role="alert" className="text-xs text-red-700">{errors.phone.message}</p>}</div>
        <div><label className="mb-1 block text-sm">{ar ? 'اللغة' : 'Language'}</label><select className={field} {...register('lang')}><option value="ar">العربية</option><option value="en">English</option></select></div>
        <button disabled={isSubmitting} className={btn}>{t('common.save')}</button>{msg && <span role="status" className="ms-3 text-sm text-emerald-700">{msg}</span>}
      </form>
      <form onSubmit={async (e) => { e.preventDefault(); if (pw.length < 8) return setPwMsg(t('validation.min8')); const { error } = await supabase.auth.updateUser({ password: pw }); setPwMsg(error ? error.message : (ar ? 'تم تغيير كلمة المرور' : 'Password changed')); if (!error) setPw('') }} className="max-w-md space-y-3">
        <h3 className="font-bold text-navy-800">{ar ? 'تغيير كلمة المرور' : 'Change password'}</h3>
        <input dir="ltr" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={field} />
        <button className={btn}>{t('common.save')}</button>{pwMsg && <p role="status" className="text-sm">{pwMsg}</p>}
      </form>
    </div>
  )
}

function Addresses() {
  const { t, i18n } = useTranslation(); const ar = i18n.language === 'ar'
  const { user } = useAuth(); const qc = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['addresses'], queryFn: acc.getAddresses })
  const [edit, setEdit] = useState<any | null>(null)
  const schema = z.object({ label: z.string().max(40).optional(), recipient_name: z.string().trim().min(2, t('validation.name')), phone: z.string().regex(SA_PHONE_REGEX, t('validation.phone')), city: z.string().min(2, t('validation.required')), district: z.string().min(2, t('validation.required')), street: z.string().min(2, t('validation.required')), building_number: z.string().max(30).optional(), additional_info: z.string().max(500).optional(), is_default: z.boolean() })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) })
  useEffect(() => { if (edit) reset({ ...edit, is_default: !!edit.is_default }) }, [edit, reset])
  const save = useMutation({ mutationFn: (v: F) => acc.saveAddress(user!.id, { ...v, id: edit?.id }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['addresses'] }); setEdit(null) } })
  const del = useMutation({ mutationFn: acc.deleteAddress, onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }) })
  if (isLoading) return <Loading />; if (isError) return <ErrorState onRetry={refetch} />
  const REQ: string[] = ['recipient_name', 'phone', 'city', 'district', 'street']
  const Fld = ({ k, l, ltr }: { k: keyof F; l: string; ltr?: boolean }) => (<div><label className="mb-1 block text-sm">{l}{REQ.includes(k) && <span className="text-red-600" aria-hidden="true"> *</span>}</label><input dir={ltr ? 'ltr' : undefined} className={field} {...register(k as any)} />{errors[k] && <p role="alert" className="text-xs text-red-700">{String(errors[k]?.message)}</p>}</div>)
  return (
    <div className="space-y-4">
      {!edit && <button className={btn} onClick={() => setEdit({ is_default: !data?.length })}>{ar ? 'إضافة عنوان' : 'Add address'}</button>}
      {edit && (
        <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="grid max-w-2xl gap-3 rounded-xl border border-line p-4 sm:grid-cols-2">
          {Fld({k:"label", l:ar ? 'التسمية (منزل، عمل)' : 'Label'})}{Fld({k:"recipient_name", l:ar ? 'اسم المستلم' : 'Recipient'})}
          {Fld({k:"phone", l:t('auth.phone'), ltr:true})}{Fld({k:"city", l:ar ? 'المدينة' : 'City'})}{Fld({k:"district", l:ar ? 'الحي' : 'District'})}{Fld({k:"street", l:ar ? 'الشارع' : 'Street'})}
          {Fld({k:"building_number", l:ar ? 'رقم المبنى' : 'Building no.'})}{Fld({k:"additional_info", l:ar ? 'تعليمات إضافية' : 'Notes'})}
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" {...register('is_default')} />{ar ? 'عنوان افتراضي' : 'Default address'}</label>
          {save.isError && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{t('common.error')}</p>}
          <div className="flex gap-2 sm:col-span-2"><button className={btn} disabled={save.isPending}>{t('common.save')}</button><button type="button" onClick={() => setEdit(null)} className="rounded-lg border border-line px-5 text-sm">{t('common.cancel')}</button></div>
        </form>)}
      {!data?.length && !edit ? <Empty text={ar ? 'لا توجد عناوين محفوظة' : 'No saved addresses'} /> : (
        <ul className="grid gap-3 md:grid-cols-2">{data?.map((a) => (
          <li key={a.id} className="rounded-xl border border-line p-4 text-sm">
            <p className="font-semibold text-navy-800">{a.label || a.recipient_name}{a.is_default && <span className="ms-2 rounded bg-gold-100 px-2 py-0.5 text-xs">{ar ? 'افتراضي' : 'Default'}</span>}</p>
            <p className="mt-1">{a.city}، {a.district}، {a.street} {a.building_number}</p><p dir="ltr" className="text-ink/60">{a.phone}</p>
            <div className="mt-3 flex gap-4"><button onClick={() => setEdit(a)} className="text-gold-600 hover:underline">{ar ? 'تعديل' : 'Edit'}</button>
              <button onClick={() => { if (confirm(ar ? 'حذف هذا العنوان؟' : 'Delete this address?')) del.mutate(a.id) }} className="text-red-700 hover:underline">{ar ? 'حذف' : 'Delete'}</button></div>
          </li>))}</ul>)}
    </div>
  )
}

function Orders() {
  const { i18n } = useTranslation(); const lang = i18n.language; const st = useStatus()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['orders'], queryFn: acc.getOrders })
  if (isLoading) return <Loading />; if (isError) return <ErrorState onRetry={refetch} />
  if (!data?.length) return <Empty text={lang === 'ar' ? 'لا توجد طلبات بعد' : 'No orders yet'} />
  return <ul className="divide-y divide-line rounded-xl border border-line">{data.map((o) => (
    <li key={o.id}><Link to={`/account/orders/${o.order_number}`} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm hover:bg-surface">
      <span><strong dir="ltr">{o.order_number}</strong><br /><span className="text-ink/60">{formatDate(o.created_at, lang)}</span></span>
      <span>{st(o.status)} · {st(o.payment_status)}</span><span className="font-semibold">{formatPrice(Number(o.total), lang)}</span></Link></li>))}</ul>
}

function OrderDetail() {
  const { number = '' } = useParams(); const { i18n } = useTranslation(); const lang = i18n.language; const ar = lang === 'ar'; const st = useStatus()
  const { user } = useAuth(); const qc = useQueryClient()
  const { data: o, isLoading, isError, refetch } = useQuery({ queryKey: ['order', number], queryFn: () => acc.getOrder(number) })
  const { data: reviews } = useQuery({ queryKey: ['my-reviews'], queryFn: acc.getMyReviews })
  const [rv, setRv] = useState<{ item: any; rating: number; comment: string } | null>(null)
  const submit = useMutation({ mutationFn: () => acc.submitReview({ product_id: rv!.item.product_id, order_item_id: rv!.item.id, user_id: user!.id, rating: rv!.rating, comment: rv!.comment }), onSuccess: () => { setRv(null); qc.invalidateQueries({ queryKey: ['my-reviews'] }) } })
  if (isLoading) return <Loading />; if (isError) return <ErrorState onRetry={refetch} />
  if (!o) return <Empty text={ar ? 'الطلب غير موجود' : 'Order not found'} />
  const canReview = ['delivered', 'completed'].includes(o.status)
  const hist = [...o.order_status_history].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at))
  return (
    <div className="space-y-6 text-sm">
      <h2 className="text-lg font-bold text-navy-800" dir="ltr">{o.order_number}</h2>
      <p>{ar ? 'الحالة' : 'Status'}: <strong>{st(o.status)}</strong> · {ar ? 'الدفع' : 'Payment'}: <strong>{st(o.payment_status)}</strong></p>
      <ul className="divide-y divide-line rounded-xl border border-line">{o.order_items.map((i: any) => {
        const done = reviews?.some((r) => r.order_item_id === i.id)
        return (<li key={i.id} className="p-3"><div className="flex justify-between gap-3"><span>{ar ? i.product_name_ar : i.product_name_en} × {i.quantity}</span><span>{formatPrice(Number(i.line_total), lang)}</span></div>
          {canReview && i.product_id && (done ? <p className="mt-1 text-xs text-ink/50">{ar ? 'تم إرسال تقييمك' : 'Review submitted'}</p> : <button onClick={() => setRv({ item: i, rating: 5, comment: '' })} className="mt-1 text-xs text-gold-600 hover:underline">{ar ? 'قيّم المنتج' : 'Review product'}</button>)}</li>)})}</ul>
      {rv && (<div className="space-y-2 rounded-xl border border-line p-4"><label className="block">{ar ? 'التقييم' : 'Rating'}<select value={rv.rating} onChange={(e) => setRv({ ...rv, rating: Number(e.target.value) })} className={`${field} mt-1`}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
        <textarea rows={3} maxLength={2000} value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} className={field} />
        {submit.isError && <p role="alert" className="text-red-700">{t2(ar)}</p>}
        <div className="flex gap-2"><button className={btn} disabled={submit.isPending} onClick={() => submit.mutate()}>{ar ? 'إرسال' : 'Submit'}</button><button onClick={() => setRv(null)} className="rounded-lg border border-line px-4">{ar ? 'إلغاء' : 'Cancel'}</button></div>
        <p className="text-xs text-ink/50">{ar ? 'يظهر التقييم بعد مراجعة الإدارة.' : 'Your review appears after moderation.'}</p></div>)}
      <div className="ms-auto max-w-xs space-y-1">
        <div className="flex justify-between"><span>{ar ? 'المجموع الفرعي' : 'Subtotal'}</span><span>{formatPrice(Number(o.subtotal), lang)}</span></div>
        {Number(o.discount_total) > 0 && <div className="flex justify-between"><span>{ar ? 'الخصم' : 'Discount'}</span><span>-{formatPrice(Number(o.discount_total), lang)}</span></div>}
        <div className="flex justify-between"><span>{ar ? 'التوصيل' : 'Delivery'}</span><span>{formatPrice(Number(o.delivery_fee), lang)}</span></div>
        <div className="flex justify-between border-t border-line pt-1 font-bold"><span>{ar ? 'الإجمالي' : 'Total'}</span><span>{formatPrice(Number(o.total), lang)}</span></div></div>
      <div><h3 className="mb-2 font-bold text-navy-800">{ar ? 'سجل الحالة' : 'Status history'}</h3><ol className="space-y-1">{hist.map((h: any) => <li key={h.id}>{formatDate(h.created_at, lang)} — {st(h.to_status)}</li>)}</ol></div>
    </div>
  )
}
const t2 = (ar: boolean) => (ar ? 'تعذر إرسال التقييم' : 'Could not submit review')

function Wishlist() {
  const { i18n } = useTranslation(); const wl = useWishlist()
  const { data, isLoading } = useQuery({ queryKey: ['wishlist-products', wl.ids], queryFn: async () => (await getProducts({ pageSize: 100 })).items.filter((p) => wl.ids.includes(p.id)), enabled: wl.ids.length > 0 })
  if (!wl.ids.length) return <Empty text={i18n.language === 'ar' ? 'قائمة المفضلة فارغة' : 'Your wishlist is empty'} />
  if (isLoading) return <Loading />
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{data?.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}

export default function Account() {
  const { t, i18n } = useTranslation(); const ar = i18n.language === 'ar'
  const { user, loading, isAdmin } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  const tabs = [['', ar ? 'الملف الشخصي' : 'Profile'], ['orders', ar ? 'طلباتي' : 'Orders'], ['addresses', ar ? 'العناوين' : 'Addresses'], ['wishlist', ar ? 'المفضلة' : 'Wishlist']]
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold text-navy-800">{t('common.account')}</h1>
        <div className="flex items-center gap-4 text-sm">{isAdmin && <Link to="/admin" className="font-medium text-gold-600 hover:underline">{ar ? 'لوحة الإدارة' : 'Admin dashboard'}</Link>}
          <button onClick={() => supabase.auth.signOut()} className="rounded-lg border border-navy-800 px-4 py-2 font-medium text-navy-800 hover:bg-navy-50">{t('common.logout')}</button></div></div>
      <nav className="mb-6 flex gap-5 overflow-x-auto border-b border-line text-sm">{tabs.map(([to, l]) => <NavLink key={to} to={`/account/${to}`.replace(/\/$/, '')} end className={({ isActive }) => `whitespace-nowrap pb-2 ${isActive ? 'border-b-2 border-gold-500 font-semibold text-navy-800' : 'text-ink/70'}`}>{l}</NavLink>)}</nav>
      <Routes><Route index element={<Profile />} /><Route path="orders" element={<Orders />} /><Route path="orders/:number" element={<OrderDetail />} /><Route path="addresses" element={<Addresses />} /><Route path="wishlist" element={<Wishlist />} /></Routes>
    </div>
  )
}
