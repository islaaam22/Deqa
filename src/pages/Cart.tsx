import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCart } from '@/services/cart'
import { quoteCart } from '@/services/orders'
import { errorText } from '@/i18n/errors'
import { Empty, Loading } from '@/components/ui/States'
import { formatPrice, pick } from '@/utils/format'

export default function Cart() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const cart = useCart()
  const key = JSON.stringify(cart.lines)
  // Totals always come from the server; the browser never computes money.
  const { data, isLoading, error } = useQuery({ queryKey: ['quote-cart', key], queryFn: () => quoteCart(cart.lines), enabled: cart.lines.length > 0, retry: false })

  if (!cart.lines.length) return <div className="mx-auto max-w-3xl px-4 py-12"><Empty text={lang === 'ar' ? 'سلتك فارغة' : 'Your cart is empty'} /><p className="mt-4 text-center"><Link to="/products" className="font-medium text-gold-600 hover:underline">{t('nav.products')}</Link></p></div>
  const err = error as (Error & { code?: string }) | null
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-navy-800">{t('common.cart')}</h1>
      {isLoading && <Loading />}
      {err && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorText(err.code ?? '', lang)}</p>}
      <ul className="divide-y divide-line rounded-xl border border-line">
        {cart.lines.map((l) => {
          const priced = data?.lines.find((x) => x.product_id === l.product_id && x.variant_id === l.variant_id)
          return (
            <li key={`${l.product_id}${l.variant_id}`} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1"><p className="font-medium text-navy-800">{priced ? pick(priced as any, 'name', lang) : '…'}</p><p className="text-xs text-ink/50" dir="ltr">{priced?.sku}</p></div>
              <div className="flex items-center rounded-lg border border-line">
                <button onClick={() => cart.setQty(l.product_id, l.variant_id, l.quantity - 1)} disabled={l.quantity <= 1} aria-label="-" className="h-9 w-9 disabled:opacity-40">−</button>
                <span className="w-8 text-center">{l.quantity}</span>
                <button onClick={() => cart.setQty(l.product_id, l.variant_id, l.quantity + 1)} aria-label="+" className="h-9 w-9">+</button>
              </div>
              <span className="w-28 text-end font-semibold">{priced ? formatPrice(priced.line_total, lang) : ''}</span>
              <button onClick={() => cart.remove(l.product_id, l.variant_id)} className="text-sm text-red-700 hover:underline">{lang === 'ar' ? 'حذف' : 'Remove'}</button>
            </li>)
        })}
      </ul>
      {data && (
        <div className="mt-6 ms-auto max-w-sm space-y-2 rounded-xl bg-surface p-5 text-sm">
          <div className="flex justify-between"><span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span><span>{formatPrice(data.subtotal, lang)}</span></div>
          <p className="text-xs text-ink/60">{lang === 'ar' ? 'رسوم التوصيل والخصومات تُحسب في صفحة الدفع' : 'Delivery fees and coupons are applied at checkout'}</p>
        </div>)}
      <div className="mt-6 flex justify-end"><Link to="/checkout" className="rounded-lg bg-navy-800 px-8 py-3 font-semibold text-white hover:bg-navy-700">{lang === 'ar' ? 'إتمام الشراء' : 'Checkout'}</Link></div>
    </div>
  )
}
