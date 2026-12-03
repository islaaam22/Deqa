const ar: Record<string, string> = {
  insufficient_stock: 'الكمية المطلوبة غير متوفرة في المخزون', invalid_coupon: 'كود الخصم غير صالح أو منتهي', coupon_min_not_met: 'لم يتحقق الحد الأدنى للطلب لهذا الكود',
  delivery_required: 'اختر خيار توصيل متاحاً', delivery_unavailable: 'خيار التوصيل غير متاح', payment_method_unavailable: 'طريقة الدفع غير متاحة',
  online_payments_not_configured: 'الدفع الإلكتروني غير مفعّل حالياً. اختر طريقة أخرى', product_unavailable: 'أحد المنتجات لم يعد متاحاً', variant_unavailable: 'أحد الخيارات لم يعد متاحاً',
  invalid_phone: 'رقم الجوال غير صالح', invalid_name: 'الاسم غير صالح', invalid_email: 'البريد الإلكتروني غير صالح', address_required: 'أكمل بيانات العنوان',
  empty_cart: 'السلة فارغة', rate_limited: 'محاولات كثيرة، حاول بعد قليل', order_failed: 'تعذر إنشاء الطلب، حاول مرة أخرى',
}
const en: Record<string, string> = {
  insufficient_stock: 'Requested quantity is not available in stock', invalid_coupon: 'Coupon is invalid or expired', coupon_min_not_met: 'Minimum order value for this coupon not met',
  delivery_required: 'Choose an available delivery option', delivery_unavailable: 'Delivery option is unavailable', payment_method_unavailable: 'Payment method unavailable',
  online_payments_not_configured: 'Online payment is not enabled yet. Choose another method', product_unavailable: 'A product is no longer available', variant_unavailable: 'An option is no longer available',
  invalid_phone: 'Invalid mobile number', invalid_name: 'Invalid name', invalid_email: 'Invalid email', address_required: 'Complete the address', empty_cart: 'Your cart is empty',
  rate_limited: 'Too many attempts, try again shortly', order_failed: 'Could not place the order, please try again',
}
export const errorText = (code: string, lang: string) => (lang === 'ar' ? ar : en)[code] ?? (lang === 'ar' ? 'حدث خطأ، حاول مرة أخرى' : 'Something went wrong. Please try again.')
