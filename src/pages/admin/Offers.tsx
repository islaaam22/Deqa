import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { toLocal } from './Crud'

const input = 'w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-navy-800'
export default function Offers() {
  const qc = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin', 'promotions'], queryFn: async () => { const { data, error } = await supabase.from('promotions').select('*, products(name_ar), categories(name_ar)').order('created_at', { ascending: false }); if (error) throw error; return data as any[] } })
  const { data: prods } = useQuery({ queryKey: ['admin', 'prod-pick'], queryFn: async () => (await supabase.from('products').select('id,name_ar').order('name_ar')).data ?? [] })
  const { data: cats } = useQuery({ queryKey: ['admin', 'categories'], queryFn: async () => (await supabase.from('categories').select('id,name_ar').order('sort_order')).data ?? [] })
  const [f, setF] = useState<any | null>(null); const [err, setErr] = useState('')
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }))
  const save = useMutation({
    mutationFn: async () => {
      if (!f.name_ar?.trim()) throw new Error('اسم العرض مطلوب')
      const v = Number(f.discount_value); if (!(v > 0)) throw new Error('قيمة الخصم يجب أن تكون أكبر من صفر'); if (f.discount_type === 'percentage' && v > 100) throw new Error('النسبة لا تتجاوز 100')
      if (f.scope === 'product' && !f.product_id) throw new Error('اختر المنتج'); if (f.scope === 'category' && !f.category_id) throw new Error('اختر الفئة')
      const row = { name_ar: f.name_ar.trim(), name_en: f.name_en?.trim() || null, discount_type: f.discount_type, discount_value: v, scope: f.scope, product_id: f.scope === 'product' ? f.product_id : null, category_id: f.scope === 'category' ? f.category_id : null,
        starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null, ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null, is_active: !!f.is_active }
      const { error } = f.id ? await supabase.from('promotions').update(row).eq('id', f.id) : await supabase.from('promotions').insert(row); if (error) throw new Error(error.message)
    }, onSuccess: () => { setF(null); setErr(''); qc.invalidateQueries({ queryKey: ['admin', 'promotions'] }); qc.invalidateQueries({ queryKey: ['products'] }) }, onError: (e: Error) => setErr(e.message),
  })
  const del = useMutation({ mutationFn: async (id: string) => { await supabase.from('promotions').delete().eq('id', id) }, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'promotions'] }) })
  return (
    <div className="space-y-4"><div className="flex items-center justify-between"><h1 className="text-xl font-bold text-navy-800">العروض والخصومات</h1>{!f && <button onClick={() => { setErr(''); setF({ discount_type: 'percentage', scope: 'store', is_active: true }) }} className="rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white">عرض جديد</button>}</div>
      <p className="text-xs text-ink/60">يُطبَّق أفضل سعر للعميل: أقل من سعر المنتج المخفّض والعروض النشطة. الحساب يتم على الخادم.</p>
      {f && (<div className="grid gap-3 rounded-xl border border-line p-4 md:grid-cols-2">
        <div><label className="mb-1 block text-sm">الاسم (عربي) *</label><input className={input} value={f.name_ar ?? ''} onChange={(e) => set('name_ar', e.target.value)} /></div><div><label className="mb-1 block text-sm">الاسم (إنجليزي)</label><input className={input} value={f.name_en ?? ''} onChange={(e) => set('name_en', e.target.value)} /></div>
        <div><label className="mb-1 block text-sm">نوع الخصم</label><select className={input} value={f.discount_type} onChange={(e) => set('discount_type', e.target.value)}><option value="percentage">نسبة مئوية</option><option value="fixed">مبلغ ثابت</option></select></div>
        <div><label className="mb-1 block text-sm">القيمة *</label><input dir="ltr" type="number" step="any" className={input} value={f.discount_value ?? ''} onChange={(e) => set('discount_value', e.target.value)} /></div>
        <div><label className="mb-1 block text-sm">النطاق</label><select className={input} value={f.scope} onChange={(e) => set('scope', e.target.value)}><option value="store">كل المتجر</option><option value="category">فئة</option><option value="product">منتج</option></select></div>
        {f.scope === 'product' && <div><label className="mb-1 block text-sm">المنتج</label><select className={input} value={f.product_id ?? ''} onChange={(e) => set('product_id', e.target.value)}><option value="">—</option>{prods?.map((p: any) => <option key={p.id} value={p.id}>{p.name_ar}</option>)}</select></div>}
        {f.scope === 'category' && <div><label className="mb-1 block text-sm">الفئة</label><select className={input} value={f.category_id ?? ''} onChange={(e) => set('category_id', e.target.value)}><option value="">—</option>{cats?.map((c: any) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></div>}
        <div><label className="mb-1 block text-sm">البداية</label><input type="datetime-local" className={input} value={f.starts_at ?? ''} onChange={(e) => set('starts_at', e.target.value)} /></div><div><label className="mb-1 block text-sm">النهاية</label><input type="datetime-local" className={input} value={f.ends_at ?? ''} onChange={(e) => set('ends_at', e.target.value)} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.is_active} onChange={(e) => set('is_active', e.target.checked)} />مفعّل</label>
        {err && <p role="alert" className="text-sm text-red-700 md:col-span-2">{err}</p>}
        <div className="flex gap-2 md:col-span-2"><button disabled={save.isPending} onClick={() => save.mutate()} className="rounded-lg bg-navy-800 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">حفظ</button><button onClick={() => setF(null)} className="rounded-lg border border-line px-5 text-sm">إلغاء</button></div></div>)}
      {isLoading ? <Loading /> : isError ? <ErrorState onRetry={refetch} /> : !data?.length ? <Empty text="لا توجد عروض" /> : (
        <table className="w-full text-sm"><tbody>{data.map((p) => <tr key={p.id} className="border-b border-line/60"><td className="px-2 py-2">{p.name_ar}</td><td className="px-2 py-2">{p.discount_type === 'percentage' ? `${p.discount_value}%` : `${p.discount_value} ر.س`}</td><td className="px-2 py-2">{p.scope === 'store' ? 'كل المتجر' : p.scope === 'category' ? p.categories?.name_ar : p.products?.name_ar}</td><td className="px-2 py-2">{p.is_active ? 'مفعّل' : 'معطّل'}</td>
          <td className="px-2 py-2 text-end"><button onClick={() => { setErr(''); setF({ ...p, starts_at: toLocal(p.starts_at), ends_at: toLocal(p.ends_at) }) }} className="text-gold-600 hover:underline">تعديل</button><button onClick={() => { if (confirm('حذف العرض؟')) del.mutate(p.id) }} className="ms-3 text-red-700 hover:underline">حذف</button></td></tr>)}</tbody></table>)}
    </div>
  )
}
