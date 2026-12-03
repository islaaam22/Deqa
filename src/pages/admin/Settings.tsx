import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Loading } from '@/components/ui/States'
import { SA_PHONE_REGEX } from '@/utils/phone'
import { uploadImage } from './Crud'

const input = 'w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-navy-800'
export default function Settings() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'settings'], queryFn: async () => { const { data, error } = await supabase.from('store_settings').select('key,value'); if (error) throw error; return Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value])) as Record<string, any> } })
  const [f, setF] = useState<Record<string, any>>({}); const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
  useEffect(() => { if (data) setF({ ...data, phones: (data.phone_numbers ?? []).join(', '), wa: (data.whatsapp_numbers ?? []).join(', ') }) }, [data])
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }))
  const save = useMutation({
    mutationFn: async () => {
      const list = (s: string) => s.split(/[,،\s]+/).map((x) => x.trim()).filter(Boolean)
      const phones = list(f.phones ?? ''); const wa = list(f.wa ?? '')
      for (const p of [...phones, ...wa]) if (!SA_PHONE_REGEX.test(p)) throw new Error(`رقم غير صالح: ${p}`)
      if (f.tiktok_url && !/^https:\/\//.test(f.tiktok_url)) throw new Error('رابط تيك توك يجب أن يبدأ بـ https://')
      const rows = [['company_name_ar', f.company_name_ar], ['company_name_en', f.company_name_en], ['phone_numbers', phones], ['whatsapp_numbers', wa], ['tiktok_url', f.tiktok_url ?? ''], ['logo_url', f.logo_url ?? ''],
        ['return_policy_ar', f.return_policy_ar ?? ''], ['return_policy_en', f.return_policy_en ?? ''], ['allow_pickup', !!f.allow_pickup], ['online_payments_configured', !!f.online_payments_configured]]
      for (const [key, value] of rows) { const { error } = await supabase.from('store_settings').upsert({ key, value }); if (error) throw new Error(error.message) }
    }, onSuccess: () => { setMsg('تم الحفظ'); setErr(''); qc.invalidateQueries() }, onError: (e: Error) => { setErr(e.message); setMsg('') },
  })
  if (isLoading) return <Loading />
  const T = ({ k, l, ltr, area }: { k: string; l: string; ltr?: boolean; area?: boolean }) => (<div className={area ? 'md:col-span-2' : ''}><label className="mb-1 block text-sm">{l}</label>{area ? <textarea rows={3} className={input} value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} /> : <input dir={ltr ? 'ltr' : undefined} className={input} value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} />}</div>)
  return (
    <div className="space-y-5"><h1 className="text-xl font-bold text-navy-800">إعدادات المتجر</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {T({k:"company_name_ar", l:"اسم الشركة (عربي)"})}{T({k:"company_name_en", l:"اسم الشركة (إنجليزي)"})}
        {T({k:"phones", l:"أرقام الاتصال (مفصولة بفاصلة)", ltr:true})}{T({k:"wa", l:"أرقام واتساب (مفصولة بفاصلة)", ltr:true})}{T({k:"tiktok_url", l:"رابط تيك توك", ltr:true})}
        <div><label className="mb-1 block text-sm">الشعار</label><div className="flex items-center gap-3">{f.logo_url && <img src={f.logo_url} alt="" className="h-12 w-12 rounded border border-line object-contain" />}<input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const r = await uploadImage('company-assets', file); set('logo_url', r.url) } catch (x: any) { setErr(x.message) } }} /></div></div>
        {T({k:"return_policy_ar", l:"سياسة الاسترجاع (عربي)", area:true})}{T({k:"return_policy_en", l:"سياسة الاسترجاع (إنجليزي)", area:true})}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.allow_pickup} onChange={(e) => set('allow_pickup', e.target.checked)} />السماح بالاستلام من الفرع</label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={!!f.online_payments_configured} onChange={(e) => { if (!e.target.checked || confirm('فعّل هذا الخيار فقط بعد ربط بوابة دفع حقيقية والتحقق منها. هل أنت متأكد؟')) set('online_payments_configured', e.target.checked) }} /><span>الدفع الإلكتروني مُفعَّل<br /><span className="text-xs text-red-700">لا تفعّله قبل ربط بوابة دفع حقيقية؛ لا يوجد حالياً تحقق تلقائي من المدفوعات.</span></span></label>
      </div>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}{msg && <p role="status" className="text-sm text-emerald-700">{msg}</p>}
      <button disabled={save.isPending} onClick={() => save.mutate()} className="rounded-lg bg-navy-800 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60">حفظ</button>
    </div>
  )
}
