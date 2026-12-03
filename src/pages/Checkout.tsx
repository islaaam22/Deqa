import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useCart } from '@/services/cart'
import { useAuth } from '@/services/auth'
import { quote, quoteCart, placeOrder, type OrderResult } from '@/services/orders'
import { getPaymentMethods } from '@/services/catalog'
import { useDelivery, useSettings } from '@/hooks/useQueries'
import { errorText } from '@/i18n/errors'
import { SA_PHONE_REGEX } from '@/utils/phone'
import { formatPrice, pick } from '@/utils/format'
import { Loading } from '@/components/ui/States'

export default function Checkout() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const nav = useNavigate()
  const cart = useCart()
  const { user } = useAuth()
  const { data: zones } = useDelivery()
  const { data: settings } = useSettings()
  const { data: methods } = useQuery({ queryKey: ['payment-methods'], queryFn: getPaymentMethods })
  const [zoneId, setZoneId] = useState<string | null>(null)
  const [pay, setPay] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState('')
  const [serverErr, setServerErr] = useState<string | null>(null)
  const pickupAllowed = settings?.allow_pickup === true
  const onlineReady = settings?.online_payments_configured === true
  const usable = useMemo(() => (methods ?? []).filter((m) => m.kind === 'offline' || onlineReady), [methods, onlineReady])

  useEffect(() => { if (!zoneId && zones?.length === 1) setZoneId(zones[0].id) }, [zones, zoneId])
  useEffect(() => { if (!pay && usable.length) setPay(usable[0].code) }, [usable, pay])

  const schema = z.object({
    name: z.string().trim().min(2, t('validation.name')).max(120),
    phone: z.string().trim().regex(SA_PHONE_REGEX, t('validation.phone')),
    email: z.union([z.literal(''), z.email(t('validation.email'))]),
    city: z.string().trim().min(2, t('validation.required')),
    district: z.string().trim().min(2, t('validation.required')),
    street: z.string().trim().min(2, t('validation.required')),
    building: z.string().max(30).optional(),
    notes: z.string().max(1000).optional(),
  })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { city: '' } })
  useEffect(() => { if (user?.email) setValue('email', user.email) }, [user, setValue])
  useEffect(() => { const z = zones?.find((x) => x.id === zoneId); if (z) setValue('city', pick(z as any, 'city', lang)) }, [zoneId, zones, lang, setValue])

  const key = JSON.stringify([cart.lines, zoneId, coupon])
  const { data: q, error: qErr, isLoading: qLoading } = useQuery({
    queryKey: ['quote', key], queryFn: () => quote(cart.lines, zoneId, coupon || undefined), enabled: cart.lines.length > 0 && (!!zoneId || pickupAllowed), retry: false,
  })
  const cartKey = JSON.stringify(cart.lines)
  const { data: cq } = useQuery({ queryKey: ['quote-cart', cartKey], queryFn: () => quoteCart(cart.lines), enabled: cart.lines.length > 0, retry: false })
  const qCode = (qErr as (Error & { code?: string }) | null)?.code

  if (!cart.lines.length) return <Navigate to="/cart" replace />
  const needZone = !zones?.length && !pickupAllowed

  const onSubmit = async (v: F) => {
    setServerErr(null)
    try {
      const res: OrderResult = await placeOrder({
        items: cart.lines, customer_name: v.name, customer_phone: v.phone, customer_email: v.email || undefined,
        payment_method: pay, delivery_zone_id: zoneId, coupon_code: coupon || undefined, notes: v.notes,
        address: { city: v.city, district: v.district, street: v.street, building_number: v.building },
      })
      cart.clear()
      nav(`/order-confirmation/${res.order_number}`, { state: { order: res, name: v.name, phone: v.phone, address: `${v.city}، ${v.district}، ${v.street}` } })
    } catch (e: any) { setServerErr(errorText(e.code ?? 'order_failed', lang)) }
  }

  const f = 'w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-navy-800'
  const E = ({ k }: { k: keyof F }) => errors[k] ? <p role="alert" className="mt-1 text-xs text-red-700">{String(errors[k]?.message)}</p> : null
  const L = ({ children, req }: { children: React.ReactNode; req?: boolean }) => <label className="mb-1 block text-sm">{children}{req && <span className="text-red-600" aria-hidden="true"> *</span>}</label>

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[1fr_360px]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
        <h1 className="text-2xl font-bold text-navy-800">{lang === 'ar' ? 'إتمام الشراء' : 'Checkout'}</h1>
        <p className="text-xs text-ink/60"><span className="text-red-600">*</span> {lang === 'ar' ? 'حقول مطلوبة' : 'required fields'}</p>
        {!user && <p className="rounded-lg bg-surface p-3 text-sm">{lang === 'ar' ? 'يمكنك الشراء كضيف، أو ' : 'You can check out as a guest, or '}<Link to="/login" className="font-medium text-gold-600 hover:underline">{t('common.login')}</Link></p>}

        <fieldset className="space-y-3"><legend className="mb-2 font-bold text-navy-800">{lang === 'ar' ? '1. بيانات العميل' : '1. Customer'}</legend>
          <div><L req>{t('auth.fullName')}</L><input className={f} autoComplete="name" {...register('name')} /><E k="name" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><L req>{t('auth.phone')}</L><input dir="ltr" inputMode="tel" className={f} autoComplete="tel" {...register('phone')} /><E k="phone" /></div>
            <div><L>{t('auth.email')}</L><input dir="ltr" type="email" className={f} autoComplete="email" {...register('email')} /><E k="email" /></div>
          </div></fieldset>

        <fieldset className="space-y-3"><legend className="mb-2 font-bold text-navy-800">{lang === 'ar' ? '2. عنوان التوصيل' : '2. Delivery address'}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><L req>{lang === 'ar' ? 'المدينة' : 'City'}</L><input className={f} {...register('city')} readOnly={!!zoneId} /><E k="city" /></div>
            <div><L req>{lang === 'ar' ? 'الحي' : 'District'}</L><input className={f} {...register('district')} /><E k="district" /></div>
            <div><L req>{lang === 'ar' ? 'الشارع' : 'Street'}</L><input className={f} {...register('street')} /><E k="street" /></div>
            <div><L>{lang === 'ar' ? 'رقم المبنى' : 'Building no.'}</L><input className={f} {...register('building')} /></div>
          </div>
          <div><L>{lang === 'ar' ? 'تعليمات إضافية' : 'Additional instructions'}</L><textarea rows={2} className={f} {...register('notes')} /></div></fieldset>

        <fieldset className="space-y-2"><legend className="mb-2 font-bold text-navy-800">{lang === 'ar' ? '3. التوصيل' : '3. Delivery'}</legend>
          {needZone && <p role="alert" className="rounded-lg bg-gold-100 p-3 text-sm">{lang === 'ar' ? 'خيارات التوصيل لم تُفعّل بعد. تواصل معنا لإتمام الطلب.' : 'Delivery options are not enabled yet. Please contact us to place your order.'}</p>}
          {zones?.map((z) => (
            <label key={z.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm ${zoneId === z.id ? 'border-navy-800 bg-navy-50' : 'border-line'}`}>
              <input type="radio" name="zone" checked={zoneId === z.id} onChange={() => setZoneId(z.id)} />
              <span className="flex-1">{pick(z as any, 'city', lang)}{pick(z as any, 'estimated_days_text', lang) && ` — ${pick(z as any, 'estimated_days_text', lang)}`}</span>
              {z.fee != null && <span className="font-semibold">{formatPrice(z.fee, lang)}</span>}
            </label>))}
          {pickupAllowed && <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm ${zoneId === null ? 'border-navy-800 bg-navy-50' : 'border-line'}`}><input type="radio" name="zone" checked={zoneId === null} onChange={() => setZoneId(null)} />{lang === 'ar' ? 'استلام من الفرع' : 'Branch pickup'}</label>}
        </fieldset>

        <fieldset className="space-y-2"><legend className="mb-2 font-bold text-navy-800">{lang === 'ar' ? '4. الدفع' : '4. Payment'}</legend>
          {!methods ? <Loading /> : !usable.length ? <p role="alert" className="rounded-lg bg-gold-100 p-3 text-sm">{lang === 'ar' ? 'لم تُفعّل طرق دفع بعد. تواصل معنا لإتمام الطلب.' : 'No payment methods are enabled yet. Please contact us to place your order.'}</p> :
            usable.map((m) => (
              <label key={m.code} className={`block cursor-pointer rounded-lg border p-3 text-sm ${pay === m.code ? 'border-navy-800 bg-navy-50' : 'border-line'}`}>
                <span className="flex items-center gap-3"><input type="radio" name="pay" checked={pay === m.code} onChange={() => setPay(m.code)} />{pick(m as any, 'name', lang)}</span>
                {pay === m.code && pick(m as any, 'instructions', lang) && <span className="mt-2 block whitespace-pre-line text-ink/70">{pick(m as any, 'instructions', lang)}</span>}
              </label>))}
          {!onlineReady && <p className="text-xs text-ink/50">{lang === 'ar' ? 'الدفع الإلكتروني (مدى، فيزا، Apple Pay…) غير مفعّل حالياً.' : 'Online card/wallet payment is not enabled yet.'}</p>}
        </fieldset>

        {serverErr && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverErr}</p>}
        <button disabled={isSubmitting || !pay || (!zoneId && !pickupAllowed) || !!(qErr && qCode !== 'invalid_coupon' && qCode !== 'coupon_min_not_met')}
          className="w-full rounded-lg bg-navy-800 py-3.5 font-semibold text-white hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? t('common.loading') : (lang === 'ar' ? 'تأكيد الطلب' : 'Place order')}</button>
        {(!zoneId && !pickupAllowed) && <p className="text-xs text-red-700">{lang === 'ar' ? 'اختر خيار التوصيل لإتمام الطلب.' : 'Choose a delivery option to place the order.'}</p>}
        {!pay && <p className="text-xs text-red-700">{lang === 'ar' ? 'اختر طريقة الدفع لإتمام الطلب.' : 'Choose a payment method to place the order.'}</p>}
      </form>

      <aside className="h-fit space-y-3 rounded-xl border border-line bg-surface p-5 text-sm md:sticky md:top-32">
        <h2 className="font-bold text-navy-800">{lang === 'ar' ? 'ملخص الطلب' : 'Order summary'}</h2>
        {(qLoading || !cq) && <Loading />}
        {(q ?? cq)?.lines.map((l) => <div key={`${l.product_id}${l.variant_id}`} className="flex justify-between gap-3"><span>{pick(l as any, 'name', lang)} × {l.quantity}</span><span>{formatPrice(l.line_total, lang)}</span></div>)}
        <div className="flex gap-2"><input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder={lang === 'ar' ? 'كود الخصم' : 'Coupon code'} dir="ltr" className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2" />
          <button type="button" onClick={() => setCoupon(couponInput.trim())} className="rounded-lg border border-navy-800 px-3 text-navy-800">{lang === 'ar' ? 'تطبيق' : 'Apply'}</button></div>
        {(qCode === 'invalid_coupon' || qCode === 'coupon_min_not_met') && <p role="alert" className="text-xs text-red-700">{errorText(qCode, lang)}</p>}
        {!q && cq && <div className="space-y-1 border-t border-line pt-3">
          <div className="flex justify-between"><span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span><span>{formatPrice(cq.subtotal, lang)}</span></div>
          <p className="text-xs text-ink/60">{lang === 'ar' ? 'اختر خيار التوصيل ليظهر الإجمالي النهائي.' : 'Choose a delivery option to see the final total.'}</p></div>}
        {q && <div className="space-y-1 border-t border-line pt-3">
          <div className="flex justify-between"><span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span><span>{formatPrice(q.subtotal, lang)}</span></div>
          {q.discount_total > 0 && <div className="flex justify-between text-emerald-700"><span>{lang === 'ar' ? 'الخصم' : 'Discount'}</span><span>-{formatPrice(q.discount_total, lang)}</span></div>}
          <div className="flex justify-between"><span>{lang === 'ar' ? 'التوصيل' : 'Delivery'}</span><span>{formatPrice(q.delivery_fee, lang)}</span></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-navy-800"><span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span><span>{formatPrice(q.total, lang)}</span></div>
          <p className="text-xs text-ink/50">{lang === 'ar' ? 'المبلغ النهائي يُحسب ويُتحقق منه على الخادم عند تأكيد الطلب.' : 'The final amount is calculated and verified on the server when you place the order.'}</p>
        </div>}
        {qErr && qCode && !['invalid_coupon', 'coupon_min_not_met'].includes(qCode) && <p role="alert" className="text-xs text-red-700">{errorText(qCode, lang)}</p>}
      </aside>
    </div>
  )
}
