import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Loading, ErrorState } from '@/components/ui/States'
import { formatPrice, formatDate } from '@/utils/format'

export default function Overview() {
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin-stats'], queryFn: async () => { const { data, error } = await supabase.rpc('admin_stats'); if (error) throw error; return data as any } })
  if (isLoading) return <Loading />; if (isError || !data) return <ErrorState onRetry={refetch} />
  const cards: [string, string | number][] = [['إجمالي المبيعات', formatPrice(Number(data.total_sales), 'ar')], ['الطلبات', data.total_orders], ['قيد الانتظار', data.pending_orders], ['المكتملة', data.completed_orders], ['العملاء', data.total_customers], ['المنتجات', data.total_products], ['مخزون منخفض', data.low_stock]]
  const daily: { day: string; orders: number; sales: number }[] = data.daily
  const max = Math.max(1, ...daily.map((d) => Number(d.sales)))
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{cards.map(([l, v]) => <div key={l} className="rounded-xl border border-line p-4"><p className="text-xs text-ink/60">{l}</p><p className="mt-1 text-xl font-bold text-navy-800">{v}</p></div>)}</div>
      <section><h2 className="mb-3 font-bold text-navy-800">المبيعات آخر 30 يوماً</h2>
        {daily.length === 0 ? <p className="text-sm text-ink/60">لا توجد طلبات بعد</p> : (
          <svg viewBox={`0 0 ${daily.length * 24} 120`} className="h-40 w-full" role="img" aria-label="Sales chart">
            {daily.map((d, i) => { const h = (Number(d.sales) / max) * 100; return <g key={d.day}><title>{`${d.day}: ${d.orders} / ${formatPrice(Number(d.sales), 'ar')}`}</title><rect x={i * 24 + 4} y={110 - h} width={16} height={Math.max(h, 1)} rx={2} fill="#142B4C" /></g> })}
          </svg>)}</section>
      <div className="grid gap-6 md:grid-cols-2">
        <section><h2 className="mb-2 font-bold text-navy-800">الأكثر مبيعاً</h2>{data.best_sellers.length ? <ul className="space-y-1 text-sm">{data.best_sellers.map((p: any) => <li key={p.id} className="flex justify-between"><span>{p.name_ar}</span><span>{p.sales_count}</span></li>)}</ul> : <p className="text-sm text-ink/60">لا توجد مبيعات بعد</p>}</section>
        <section><h2 className="mb-2 font-bold text-navy-800">أحدث الطلبات</h2>{data.recent_orders.length ? <ul className="space-y-1 text-sm">{data.recent_orders.map((o: any) => <li key={o.order_number} className="flex justify-between gap-2"><span dir="ltr">{o.order_number}</span><span>{o.customer_name}</span><span>{formatPrice(Number(o.total), 'ar')}</span><span className="text-xs text-ink/50">{formatDate(o.created_at, 'ar')}</span></li>)}</ul> : <p className="text-sm text-ink/60">لا توجد طلبات بعد</p>}</section>
      </div>
    </div>
  )
}
