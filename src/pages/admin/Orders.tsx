import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { formatDate, formatPrice } from '@/utils/format'

const ST: Record<string, string> = { pending: 'قيد المراجعة', confirmed: 'مؤكد', processing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التسليم', completed: 'مكتمل', cancelled: 'ملغي', paid: 'مدفوع', failed: 'فشل', cod_pending: 'دفع عند الاستلام', awaiting_verification: 'بانتظار التحقق', refunded: 'مسترد' }
const NEXT: Record<string, string[]> = { pending: ['confirmed', 'cancelled'], confirmed: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: ['completed'] }
const ONLINE = ['mada', 'visa', 'mastercard', 'apple_pay', 'stc_pay']
const input = 'rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-navy-800'

export default function Orders() {
  const [status, setStatus] = useState(''); const [search, setSearch] = useState(''); const [open, setOpen] = useState<string | null>(null)
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin', 'orders', status, search], queryFn: async () => {
    let q = supabase.from('orders').select('id,order_number,customer_name,customer_phone,status,payment_status,payment_method,total,created_at').order('created_at', { ascending: false }).limit(200)
    if (status) q = q.eq('status', status)
    const s = search.trim().replace(/[%,()*\\]/g, ' ')
    if (s) q = q.or(`order_number.ilike.%${s}%,customer_name.ilike.%${s}%,customer_phone.ilike.%${s}%`)
    const { data, error } = await q; if (error) throw error; return data as any[] } })
  if (open) return <OrderDetail id={open} onBack={() => setOpen(null)} />
  return (
    <div className="space-y-4"><h1 className="text-xl font-bold text-navy-800">الطلبات</h1>
      <div className="flex flex-wrap gap-2"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="رقم الطلب / الاسم / الجوال" className={`${input} w-64`} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={input}><option value="">كل الحالات</option>{['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{ST[s]}</option>)}</select></div>
      {isLoading ? <Loading /> : isError ? <ErrorState onRetry={refetch} /> : !data?.length ? <Empty text="لا توجد طلبات" /> : (
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-line text-ink/60">{['الطلب', 'العميل', 'الحالة', 'الدفع', 'الإجمالي', 'التاريخ'].map((h) => <th key={h} className="px-2 py-2 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody>{data.map((o) => <tr key={o.id} onClick={() => setOpen(o.id)} className="cursor-pointer border-b border-line/60 hover:bg-surface"><td dir="ltr" className="px-2 py-2 font-medium text-navy-800">{o.order_number}</td><td className="px-2 py-2">{o.customer_name}<br /><span dir="ltr" className="text-xs text-ink/50">{o.customer_phone}</span></td>
            <td className="px-2 py-2">{ST[o.status]}</td><td className="px-2 py-2">{ST[o.payment_status]}</td><td className="px-2 py-2">{formatPrice(Number(o.total), 'ar')}</td><td className="px-2 py-2 text-xs">{formatDate(o.created_at, 'ar')}</td></tr>)}</tbody></table></div>)}
    </div>
  )
}

function OrderDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const qc = useQueryClient(); const [note, setNote] = useState(''); const [stNote, setStNote] = useState(''); const [ref, setRef] = useState('')
  const key = ['admin', 'order', id]
  const { data: o, isLoading, isError, refetch } = useQuery({ queryKey: key, queryFn: async () => { const { data, error } = await supabase.from('orders').select('*, order_items(*), order_status_history(*), order_notes(*), payments(*)').eq('id', id).single(); if (error) throw error; return data as any } })
  const done = () => { qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ['admin', 'orders'] }); qc.invalidateQueries({ queryKey: ['admin-stats'] }); qc.invalidateQueries({ queryKey: ['admin', 'inventory'] }) }
  const setStatus = useMutation({ mutationFn: async (s: string) => { const { error } = await supabase.rpc('admin_update_order_status', { _order_id: id, _new_status: s, _note: stNote || null }); if (error) throw new Error(error.message) }, onSuccess: () => { setStNote(''); done() }, onError: (e: Error) => alert(e.message) })
  const setPay = useMutation({ mutationFn: async (s: string) => { const { error } = await supabase.rpc('admin_set_payment_status', { _order_id: id, _new_status: s, _reference: ref || null }); if (error) throw new Error(error.message) }, onSuccess: done, onError: (e: Error) => alert(e.message.includes('gateway') ? 'الدفع الإلكتروني لا يُؤكَّد يدوياً؛ يلزم التحقق من بوابة الدفع.' : e.message) })
  const addNote = useMutation({ mutationFn: async () => { const { error } = await supabase.rpc('admin_add_order_note', { _order_id: id, _note: note.trim() }); if (error) throw new Error(error.message) }, onSuccess: () => { setNote(''); done() } })
  if (isLoading) return <Loading />; if (isError || !o) return <ErrorState onRetry={refetch} />
  const next = NEXT[o.status] ?? []; const online = ONLINE.includes(o.payment_method)
  const hist = [...o.order_status_history].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at))
  return (
    <div className="space-y-6 text-sm">
      <button onClick={onBack} className="text-gold-600 hover:underline">← كل الطلبات</button>
      <div className="flex flex-wrap items-center gap-3"><h1 dir="ltr" className="text-xl font-bold text-navy-800">{o.order_number}</h1><span className="rounded bg-surface px-2 py-1">{ST[o.status]}</span><span className="rounded bg-surface px-2 py-1">{ST[o.payment_status]}</span></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1 rounded-xl border border-line p-4"><h2 className="font-bold">العميل</h2><p>{o.customer_name}</p><p dir="ltr" className="text-start">{o.customer_phone}</p>{o.customer_email && <p dir="ltr" className="text-start">{o.customer_email}</p>}{!o.user_id && <p className="text-xs text-ink/50">طلب ضيف</p>}</div>
        <div className="space-y-1 rounded-xl border border-line p-4"><h2 className="font-bold">التوصيل</h2>{o.is_pickup ? <p>استلام من الفرع</p> : <p>{o.ship_city}، {o.ship_district}، {o.ship_street} {o.ship_building_number}</p>}{o.ship_additional_info && <p>{o.ship_additional_info}</p>}{o.customer_notes && <p className="text-ink/70">ملاحظات العميل: {o.customer_notes}</p>}</div>
      </div>
      <table className="w-full"><thead><tr className="border-b border-line text-ink/60">{['المنتج', 'SKU', 'السعر', 'الكمية', 'الإجمالي'].map((h) => <th key={h} className="px-2 py-2 text-start font-medium">{h}</th>)}</tr></thead>
        <tbody>{o.order_items.map((i: any) => <tr key={i.id} className="border-b border-line/60"><td className="px-2 py-2">{i.product_name_ar}</td><td dir="ltr" className="px-2 py-2">{i.sku}</td><td className="px-2 py-2">{formatPrice(Number(i.unit_price), 'ar')}</td><td className="px-2 py-2">{i.quantity}</td><td className="px-2 py-2">{formatPrice(Number(i.line_total), 'ar')}</td></tr>)}</tbody></table>
      <div className="ms-auto max-w-xs space-y-1"><div className="flex justify-between"><span>المجموع الفرعي</span><span>{formatPrice(Number(o.subtotal), 'ar')}</span></div>{Number(o.discount_total) > 0 && <div className="flex justify-between"><span>الخصم {o.coupon_code && `(${o.coupon_code})`}</span><span>-{formatPrice(Number(o.discount_total), 'ar')}</span></div>}<div className="flex justify-between"><span>التوصيل</span><span>{formatPrice(Number(o.delivery_fee), 'ar')}</span></div><div className="flex justify-between border-t border-line pt-1 font-bold"><span>الإجمالي</span><span>{formatPrice(Number(o.total), 'ar')}</span></div></div>

      <section className="space-y-2 rounded-xl border border-line p-4"><h2 className="font-bold">تغيير حالة الطلب</h2>
        {next.length ? (<div className="flex flex-wrap items-center gap-2"><input value={stNote} onChange={(e) => setStNote(e.target.value)} placeholder="ملاحظة (اختياري)" className={`${input} min-w-48 flex-1`} />
          {next.map((s) => <button key={s} disabled={setStatus.isPending} onClick={() => { if (s !== 'cancelled' || confirm('إلغاء الطلب وإرجاع المخزون؟')) setStatus.mutate(s) }} className={`rounded-lg px-4 py-2 font-semibold ${s === 'cancelled' ? 'border border-red-700 text-red-700' : 'bg-navy-800 text-white'}`}>{ST[s]}</button>)}</div>) : <p className="text-ink/60">لا توجد انتقالات متاحة من هذه الحالة.</p>}</section>

      <section className="space-y-2 rounded-xl border border-line p-4"><h2 className="font-bold">الدفع ({o.payment_method})</h2>
        {online ? <p className="text-ink/70">الدفع الإلكتروني يُؤكَّد فقط عبر التحقق من بوابة الدفع. (البوابة غير مرتبطة بعد.)</p> : (
          <div className="flex flex-wrap items-center gap-2"><input dir="ltr" value={ref} onChange={(e) => setRef(e.target.value)} placeholder={o.payment_method === 'bank_transfer' ? 'مرجع التحويل' : 'مرجع (اختياري)'} className={`${input} w-56`} />
            <button disabled={setPay.isPending || o.payment_status === 'paid'} onClick={() => { if (confirm('تأكيد استلام المبلغ؟')) setPay.mutate('paid') }} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50">تأكيد الدفع</button>
            <button disabled={setPay.isPending} onClick={() => setPay.mutate('failed')} className="rounded-lg border border-red-700 px-4 py-2 text-red-700">فشل الدفع</button></div>)}
        <p className="text-xs text-ink/50">الاسترداد يتطلب مزوّد دفع ولم يُفعَّل بعد.</p></section>

      <section><h2 className="mb-2 font-bold">ملاحظات داخلية</h2>{o.order_notes.length ? <ul className="mb-2 space-y-1">{[...o.order_notes].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at)).map((n: any) => <li key={n.id}>{formatDate(n.created_at, 'ar')} — {n.note}</li>)}</ul> : null}
        <div className="flex gap-2"><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} placeholder="أضف ملاحظة" className={`${input} flex-1`} /><button disabled={!note.trim() || addNote.isPending} onClick={() => addNote.mutate()} className="rounded-lg bg-navy-800 px-4 text-white disabled:opacity-50">إضافة</button></div></section>
      <section><h2 className="mb-2 font-bold">سجل الحالات</h2><ol className="space-y-1">{hist.map((h: any) => <li key={h.id}>{formatDate(h.created_at, 'ar')} — {ST[h.to_status]}{h.note && ` (${h.note})`}</li>)}</ol></section>
    </div>
  )
}
