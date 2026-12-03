import { Link, NavLink, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/services/auth'
import { Loading } from '@/components/ui/States'

const LINKS: [string, string][] = [
  ['', 'نظرة عامة'], ['orders', 'الطلبات'], ['products', 'المنتجات'], ['inventory', 'المخزون'], ['categories', 'الفئات'], ['brands', 'العلامات التجارية'],
  ['banners', 'البنرات'], ['homepage', 'أقسام الرئيسية'], ['offers', 'العروض'], ['coupons', 'كوبونات الخصم'], ['branches', 'الفروع'], ['delivery', 'التوصيل'],
  ['installation', 'التركيب'], ['warranty', 'الضمان'], ['payments', 'طرق الدفع'], ['customers', 'العملاء'], ['messages', 'الرسائل'], ['reviews', 'التقييمات'], ['settings', 'إعدادات المتجر'],
]
// UI guard only. Every query and function below is also enforced by RLS / is_admin() on the server.
export default function AdminLayout() {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-surface">
      <header className="flex items-center justify-between bg-navy-800 px-4 py-3 text-white">
        <strong>لوحة إدارة دقة وإتقان</strong><Link to="/" className="text-sm text-gold-400 hover:underline">العودة للمتجر</Link>
      </header>
      <div className="mx-auto grid max-w-[1400px] gap-4 p-4 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {LINKS.map(([to, l]) => <NavLink key={to} to={`/admin/${to}`.replace(/\/$/, '')} end className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-navy-800 text-white' : 'bg-white text-navy-800 hover:bg-navy-50'}`}>{l}</NavLink>)}
        </nav>
        <main className="min-w-0 rounded-xl bg-white p-5 shadow-sm"><Outlet /></main>
      </div>
    </div>
  )
}
