import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useCart } from '@/services/cart'
import { useTranslation } from 'react-i18next'
import { formatPrice } from '@/utils/format'
import type { OrderResult } from '@/services/orders'

const STATUS: Record<string, [string, string]> = { pending: ['قيد المراجعة', 'Pending'], cod_pending: ['الدفع عند الاستلام', 'Cash on delivery'], awaiting_verification: ['بانتظار التحقق', 'Awaiting verification'] }

export default function OrderConfirmation() {
  const { number } = useParams()
  const { i18n } = useTranslation()
  const lang = i18n.language
  const st = useLocation().state as { order?: OrderResult; name?: string; phone?: string; address?: string } | null
  const o = st?.order
  const cart = useCart()
  // Safety net: an order was just placed, so the cart must be empty (also removes the saved copy for signed-in users).
  useEffect(() => { if (o) cart.clear() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const tr = (k: string) => (STATUS[k] ? STATUS[k][lang === 'ar' ? 0 : 1] : k)
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-xl border border-line p-6">
        <h1 className="text-2xl font-bold text-navy-800">{lang === 'ar' ? 'تم استلام طلبك' : 'Order received'}</h1>
        <p className="mt-2 text-sm">{lang === 'ar' ? 'رقم الطلب' : 'Order number'}: <strong dir="ltr">{number}</strong></p>
        {o ? (
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt>{lang === 'ar' ? 'حالة الطلب' : 'Order status'}</dt><dd>{tr(o.status)}</dd></div>
            <div className="flex justify-between"><dt>{lang === 'ar' ? 'حالة الدفع' : 'Payment status'}</dt><dd>{tr(o.payment_status)}</dd></div>
            {st?.name && <div className="flex justify-between"><dt>{lang === 'ar' ? 'العميل' : 'Customer'}</dt><dd>{st.name} — <span dir="ltr">{st.phone}</span></dd></div>}
            {st?.address && <div className="flex justify-between gap-4"><dt>{lang === 'ar' ? 'العنوان' : 'Address'}</dt><dd>{st.address}</dd></div>}
            <div className="flex justify-between"><dt>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</dt><dd>{formatPrice(Number(o.subtotal), lang)}</dd></div>
            {Number(o.discount_total) > 0 && <div className="flex justify-between"><dt>{lang === 'ar' ? 'الخصم' : 'Discount'}</dt><dd>-{formatPrice(Number(o.discount_total), lang)}</dd></div>}
            <div className="flex justify-between"><dt>{lang === 'ar' ? 'التوصيل' : 'Delivery'}</dt><dd>{formatPrice(Number(o.delivery_fee), lang)}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-navy-800"><dt>{lang === 'ar' ? 'الإجمالي' : 'Total'}</dt><dd>{formatPrice(Number(o.total), lang)}</dd></div>
          </dl>
        ) : <p className="mt-4 text-sm text-ink/60">{lang === 'ar' ? 'احتفظ برقم الطلب للتواصل معنا بخصوص طلبك.' : 'Keep your order number to contact us about your order.'}</p>}
        <p className="mt-6 text-xs text-ink/60">{lang === 'ar' ? 'لا يعني استلام الطلب تأكيد التوفر أو الدفع؛ سنتواصل معك لإكمال الإجراءات.' : 'Receiving the order does not by itself confirm payment; we will contact you to complete the process.'}</p>
        <Link to="/products" className="mt-5 inline-block text-sm font-medium text-gold-600 hover:underline">{lang === 'ar' ? 'متابعة التسوق' : 'Continue shopping'}</Link>
      </div>
    </div>
  )
}
