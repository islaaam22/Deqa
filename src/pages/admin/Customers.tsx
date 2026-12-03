import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { formatDate, formatPrice } from '@/utils/format'
import { useState } from 'react'

// Read-only: administrators can see contact info and order history, never credentials.
export default function Customers() {
  const [sel, setSel] = useState<any | null>(null)
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin', 'customers'], queryFn: async () => { const { data, error } = await supabase.from('profiles').select('id,full_name,phone,email,created_at').order('created_at', { ascending: false }).limit(300); if (error) throw error; return data as any[] } })
  const { data: orders } = useQuery({ queryKey: ['admin', 'cust-orders', sel?.id], enabled: !!sel, queryFn: async () => (await supabase.from('orders').select('order_number,status,total,created_at').eq('user_id', sel.id).order('created_at', { ascending: false })).data ?? [] })
  if (isLoading) return <Loading />; if (isError) return <ErrorState onRetry={refetch} />
  return (
    <div className="space-y-4"><h1 className="text-xl font-bold text-navy-800">العملاء</h1>
      {!data?.length ? <Empty text="لا يوجد عملاء بعد" /> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-line text-ink/60">{['الاسم', 'البريد', 'الجوال', 'التسجيل'].map((h) => <th key={h} className="px-2 py-2 text-start font-medium">{h}</th>)}</tr></thead>
        <tbody>{data.map((c) => <tr key={c.id} onClick={() => setSel(c)} className="cursor-pointer border-b border-line/60 hover:bg-surface"><td className="px-2 py-2">{c.full_name || '—'}</td><td dir="ltr" className="px-2 py-2 text-start">{c.email}</td><td dir="ltr" className="px-2 py-2 text-start">{c.phone ?? ''}</td><td className="px-2 py-2 text-xs">{formatDate(c.created_at, 'ar')}</td></tr>)}</tbody></table></div>}
      {sel && <div className="rounded-xl border border-line p-4 text-sm"><h2 className="mb-2 font-bold">{sel.full_name || sel.email} — الطلبات</h2>{orders?.length ? <ul className="space-y-1">{orders.map((o: any) => <li key={o.order_number} className="flex gap-4"><span dir="ltr">{o.order_number}</span><span>{o.status}</span><span>{formatPrice(Number(o.total), 'ar')}</span><span className="text-xs text-ink/50">{formatDate(o.created_at, 'ar')}</span></li>)}</ul> : <p className="text-ink/60">لا توجد طلبات</p>}</div>}
    </div>
  )
}
