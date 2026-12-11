import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, ShoppingCart, User, Menu, X, Phone, LogOut } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Wordmark } from '@/components/ui/Wordmark'
import { setLanguage } from '@/i18n'
import { useAuth } from '@/services/auth'
import { useSettings } from '@/hooks/useQueries'
import { useCart } from '@/services/cart'
import { telLink } from '@/utils/phone'

export function Header() {
  const { t, i18n } = useTranslation()
  const { user, isAdmin } = useAuth()
  const { data: settings } = useSettings()
  const nav = useNavigate()
  const { count } = useCart()
  const loc = useLocation()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const phone = (settings?.phone_numbers as string[] | undefined)?.[0]

  const links = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/products', label: t('nav.products') },
    { to: '/products?category=air-conditioners', label: t('nav.ac') },
    { to: '/products?category=small-appliances', label: t('nav.appliances') },
    { to: '/products?discounted=1', label: t('nav.offers') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ]
  const submit = (e: FormEvent) => { e.preventDefault(); nav(`/products?q=${encodeURIComponent(q.trim())}`); setOpen(false) }
  const logout = async () => { setOpen(false); await supabase.auth.signOut(); nav('/') }
  // A menu item is active only when its path AND its query string (category / offers) match the current page.
  const isOn = (to: string, end?: boolean) => {
    const [path, qs] = to.split('?')
    if (end ? loc.pathname !== path : !(loc.pathname === path || loc.pathname.startsWith(path + '/'))) return false
    const cur = new URLSearchParams(loc.search)
    if (qs) { for (const [k, v] of new URLSearchParams(qs)) if (cur.get(k) !== v) return false; return true }
    return !(path === '/products' && ['category', 'discounted', 'featured', 'sort'].some((k) => cur.has(k)))
  }
  const toggleLang = () => setLanguage(i18n.language === 'ar' ? 'en' : 'ar') // stays on the same route

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="hidden bg-navy-800 text-xs text-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <span>{i18n.language === 'ar' ? 'حائل، المملكة العربية السعودية' : 'Hail, Saudi Arabia'}</span>
          {phone && <a href={telLink(phone)} dir="ltr" className="flex items-center gap-1 hover:text-gold-400"><Phone size={13} />{phone}</a>}
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        <Wordmark />
        <form onSubmit={submit} role="search" className="relative mx-auto hidden max-w-xl flex-1 md:block">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.search')} aria-label={t('common.search')}
                 className="w-full rounded-full border border-line bg-surface py-2.5 ps-5 pe-12 text-sm outline-none focus:border-navy-800" />
          <button type="submit" aria-label={t('common.search')} className="absolute end-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-navy-800 text-white"><Search size={16} /></button>
        </form>
        <div className="ms-auto flex items-center gap-1 md:ms-0">
          <button onClick={toggleLang} className="rounded-lg px-3 py-2 text-sm font-medium text-navy-800 hover:bg-surface">{t('common.language')}</button>
          <Link to={user ? (isAdmin ? '/admin' : '/account') : '/login'} state={{ from: loc.pathname }} className="grid h-10 w-10 place-items-center rounded-lg text-navy-800 hover:bg-surface" aria-label={t('common.account')}><User size={20} /></Link>
          {user && <button onClick={logout} title={t('common.logout')} aria-label={t('common.logout')} className="grid h-10 w-10 place-items-center rounded-lg text-navy-800 hover:bg-surface"><LogOut size={20} className="rtl:-scale-x-100" /></button>}
          <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-lg text-navy-800 hover:bg-surface" aria-label={`${t('common.cart')} (${count})`}><ShoppingCart size={20} />{count > 0 && <span className="absolute -top-0.5 end-0 grid h-5 min-w-5 place-items-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-navy-900">{count}</span>}</Link>
        </div>
      </div>
      <nav className={`${open ? 'block' : 'hidden'} border-t border-line md:block`} aria-label="Main">
        <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-2 md:flex-row md:gap-6">
          {links.map((l) => (
            <li key={l.to}><Link to={l.to} onClick={() => setOpen(false)} aria-current={isOn(l.to, l.end) ? 'page' : undefined}
              className={`block border-b-2 py-1.5 text-sm font-medium transition ${isOn(l.to, l.end) ? 'border-gold-500 text-gold-600' : 'border-transparent text-navy-800 hover:border-gold-500 hover:text-gold-600'}`}>{l.label}</Link></li>
          ))}
          {user && <li className="md:hidden"><button onClick={logout} className="block w-full border-b-2 border-transparent py-1.5 text-start text-sm font-medium text-red-700">{t('common.logout')}</button></li>}
        </ul>
      </nav>
    </header>
  )
}
