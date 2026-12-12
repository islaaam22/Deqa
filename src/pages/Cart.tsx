import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react'
import { useCart } from '@/services/cart'
import { quoteCart } from '@/services/orders'
import { getCartProducts } from '@/services/catalog'
import { errorText } from '@/i18n/errors'
import { Empty, Loading } from '@/components/ui/States'
import { formatPrice, pick } from '@/utils/format'

export default function Cart() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language; const ar = lang === 'ar'
  const cart = useCart()
  const key = JSON.stringify(cart.lines)
  // Totals always come from the server; the browser never computes money.
  const { data, isLoading, error } = useQuery({ queryKey: ['quote-cart', key], queryFn: () => quoteCart(cart.lines), enabled: cart.lines.length > 0, retry: false })
  const ids = cart.lines.map((l) => l.product_id).sort().join(',')
  const { data: info } = useQuery({ queryKey: ['cart-products', ids], queryFn: () => getCartProducts(cart.lines.map((l) => l.product_id)), enabled: cart.lines.length > 0, staleTime: 60_000 })

  if (!cart.lines.length) return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <span className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-navy-50 text-navy-800"><ShoppingBag size={36} strokeWidth={1.5} /></span>
      <Empty text={ar ? 'سلتك فارغة' : 'Your cart is empty'} />
      <Link to="/products" className="btn-primary mt-6 px-8">{ar ? 'تصفح المنتجات' : 'Browse products'}</Link>
    </div>)
  const err = error as (Error & { code?: string }) | null
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-navy-800"><ShoppingBag className="text-gold-600" />{t('common.cart')}</h1>
          <p className="mt-1 text-sm text-ink/60">{ar ? 'راجع منتجاتك وعدّل الكميات ثم أكمل الطلب.' : 'Review your items, adjust quantities and continue to checkout.'}</p>
        </div>
        <button onClick={() => cart.clear()} className="btn-outline btn-sm"><Trash2 size={15} />{ar ? 'إفراغ السلة' : 'Empty cart'}</button>
      </div>
      {isLoading && <Loading />}
      {err && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorText(err.code ?? '', lang)}</p>}
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-3">
          {cart.lines.map((l) => {
            const priced = data?.lines.find((x) => x.product_id === l.product_id && x.variant_id === l.variant_id)
            const meta = info?.[l.product_id]
            const name = priced ? pick(priced as any, 'name', lang) : '…'
            return (
              <li key={`${l.product_id}${l.variant_id}`} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-gold-500/60">
                <Link to={meta ? `/products/${meta.slug}` : '#'} className="grid h-24 w-24 flex-none place-items-center overflow-hidden rounded-xl bg-surface">
                  {meta?.image ? <img src={meta.image} alt={name} className="h-full w-full object-contain p-2" /> : <ShoppingBag className="text-ink/25" />}
                </Link>
                <div className="min-w-0 flex-1 basis-40">
                  <Link to={meta ? `/products/${meta.slug}` : '#'} className="line-clamp-2 font-semibold text-navy-800 hover:text-gold-600">{name}</Link>
                  <p className="mt-0.5 text-xs text-ink/50" dir="ltr">{priced?.sku}</p>
                  {priced && <p className="mt-1 text-sm text-ink/70">{ar ? 'سعر الوحدة: ' : 'Unit price: '}<strong className="text-navy-800">{formatPrice(priced.unit_price, lang)}</strong></p>}
                </div>
                <div className="flex items-center overflow-hidden rounded-full border-2 border-navy-800/15 bg-surface">
                  <button onClick={() => cart.setQty(l.product_id, l.variant_id, l.quantity - 1)} disabled={l.quantity <= 1} aria-label="-" className="grid h-10 w-10 place-items-center transition hover:bg-navy-800 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-inherit"><Minus size={16} /></button>
                  <span className="w-9 text-center font-semibold">{l.quantity}</span>
                  <button onClick={() => cart.setQty(l.product_id, l.variant_id, l.quantity + 1)} aria-label="+" className="grid h-10 w-10 place-items-center transition hover:bg-navy-800 hover:text-white"><Plus size={16} /></button>
                </div>
                <div className="min-w-24 text-end">
                  <div className="text-lg font-bold text-navy-800">{priced ? formatPrice(priced.line_total, lang) : ''}</div>
                </div>
                <button onClick={() => cart.remove(l.product_id, l.variant_id)} aria-label={ar ? 'حذف' : 'Remove'} title={ar ? 'حذف' : 'Remove'} className="grid h-10 w-10 place-items-center rounded-full border border-red-200 text-red-600 transition hover:bg-red-600 hover:text-white"><Trash2 size={17} /></button>
              </li>)
          })}
        </ul>

        <aside className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm lg:sticky lg:top-28">
          <h2 className="text-xl font-bold text-navy-800">{ar ? 'ملخص الطلب' : 'Order summary'}</h2>
          <div className="flex justify-between border-b border-line pb-3 text-sm"><span className="text-ink/70">{ar ? 'المجموع الفرعي' : 'Subtotal'}</span><span className="text-lg font-bold text-navy-800">{data ? formatPrice(data.subtotal, lang) : '…'}</span></div>
          <p className="text-xs text-ink/60">{ar ? 'رسوم التوصيل والخصومات تُحسب في صفحة الدفع' : 'Delivery fees and coupons are applied at checkout'}</p>
          <Link to="/checkout" className="btn-primary w-full py-3.5 text-base">{ar ? 'إتمام الشراء' : 'Proceed to checkout'}<ArrowRight size={18} className="rtl:rotate-180" /></Link>
          <Link to="/products" className="btn-outline w-full">{ar ? 'متابعة التسوق' : 'Continue shopping'}</Link>
        </aside>
      </div>
    </div>
  )
}
