import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { formatDate } from '@/utils/format'

const input = 'rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-navy-800'
const REASONS: [string, string][] = [['initial', 'رصيد افتتاحي'], ['adjustment', 'تعديل'], ['return', 'مرتجع'], ['correction', 'تصحيح جرد']]
const MOVE: Record<string, string> = { initial: 'رصيد افتتاحي', adjustment: 'تعديل', order: 'طلب', order_cancelled: 'إلغاء طلب', return: 'مرتجع', correction: 'تصحيح جرد' }

export default function Inventory() {
  const qc = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin', 'inventory'], queryFn: async () => { const { data, error } = await supabase.from('inventory').select('*, products(name_ar, sku)').order('quantity'); if (error) throw error; return data as any[] } })
  const [sel, setSel] = useState<any | null>(null)
  const [delta, setDelta] = useState(''); const [reason, setReason] = useState('adjustment'); const [note, setNote] = useState(''); const [err, setErr] = useState('')
  const { data: moves } = useQuery({ queryKey: ['admin', 'moves', sel?.product_id], enabled: !!sel, queryFn: async () => (await supabase.from('inventory_movements').select('*').eq('product_id', sel.product_id).order('created_at', { ascending: false }).limit(20)).data ?? [] })
  const adj = useMutation({
    mutationFn: async () => { const d = Number(delta); if (!Number.isInteger(d) || d === 0) throw new Error('أدخل عدداً صحيحاً غير صفري (سالب للخصم)'); if (sel.quantity + d < 0) throw new Error('الكمية لا يمكن أن تكون سالبة')
      const { error } = await supabase.rpc('admin_adjust_inventory', { _product_id: sel.product_id, _variant_id: sel.variant_id, _change: d, _reason: reason, _note: note || null }); if (error) throw new Error(error.message) },
    onSuccess: () => { setDelta(''); setNote(''); setErr(''); setSel(null); qc.invalidateQueries({ queryKey: ['admin'] }); qc.invalidateQueries({ queryKey: ['products'] }) }, onError: (e: Error) => setErr(e.message),
  })
  const upd = useMutation({ mutationFn: async ({ id, v }: { id: string; v: number }) => { const { error } = await supabase.from('inventory').update({ low_stock_threshold: v }).eq('id', id); if (error) throw error }, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'inventory'] }) })
  if (isLoading) return <Loading />; if (isError) return <ErrorState onRetry={refetch} />
  return (
    <div className="space-y-5"><h1 className="text-xl font-bold text-navy-800">المخزون</h1>
      {!data?.length ? <Empty text="لا توجد منتجات" /> : (
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-line text-ink/60">{['المنتج', 'SKU', 'الكمية', 'حد التنبيه', 'الحالة', ''].map((h, i) => <th key={i} className="px-2 py-2 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody>{data.map((r) => { const low = r.quantity <= r.low_stock_threshold
            return (<tr key={r.id} className="border-b border-line/60"><td className="px-2 py-2">{r.products?.name_ar}</td><td dir="ltr" className="px-2 py-2">{r.products?.sku}</td><td className="px-2 py-2 font-semibold">{r.quantity}</td>
              <td className="px-2 py-2"><input type="number" min={0} defaultValue={r.low_stock_threshold} onBlur={(e) => { const v = Number(e.target.value); if (v >= 0 && v !== r.low_stock_threshold) upd.mutate({ id: r.id, v }) }} className={`${input} w-20`} /></td>
              <td className={`px-2 py-2 ${r.quantity === 0 ? 'text-red-700' : low ? 'text-amber-700' : 'text-emerald-700'}`}>{r.quantity === 0 ? 'نفد' : low ? 'منخفض' : 'متوفر'}</td>
              <td className="px-2 py-2 text-end"><button onClick={() => { setSel(r); setErr('') }} className="text-gold-600 hover:underline">تعديل الكمية</button></td></tr>) })}</tbody></table></div>)}
      {sel && (<div className="space-y-3 rounded-xl border border-line p-4"><h2 className="font-bold">{sel.products?.name_ar} — الكمية الحالية: {sel.quantity}</h2>
        <div className="flex flex-wrap gap-2"><input dir="ltr" type="number" placeholder="+10 أو -2" value={delta} onChange={(e) => setDelta(e.target.value)} className={`${input} w-32`} />
          <select value={reason} onChange={(e) => setReason(e.target.value)} className={input}>{REASONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <input placeholder="ملاحظة" value={note} onChange={(e) => setNote(e.target.value)} className={`${input} min-w-48 flex-1`} />
          <button disabled={adj.isPending} onClick={() => adj.mutate()} className="rounded-lg bg-navy-800 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">تطبيق</button><button onClick={() => setSel(null)} className="rounded-lg border border-line px-4 text-sm">إغلاق</button></div>
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <h3 className="pt-2 text-sm font-bold">سجل الحركات</h3>{moves?.length ? <ul className="space-y-1 text-sm">{moves.map((m: any) => <li key={m.id} className="flex gap-4"><span dir="ltr" className={m.change > 0 ? 'text-emerald-700' : 'text-red-700'}>{m.change > 0 ? '+' : ''}{m.change}</span><span>→ {m.quantity_after}</span><span>{MOVE[m.reason] ?? m.reason}</span><span className="text-ink/50">{formatDate(m.created_at, 'ar')}</span>{m.note && <span>{m.note}</span>}</li>)}</ul> : <p className="text-sm text-ink/60">لا توجد حركات</p>}</div>)}
    </div>
  )
}
