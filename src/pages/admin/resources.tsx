import Crud, { type CrudConfig } from './Crud'
import { BannerSlide } from '@/components/ui/BannerSlide'

const t = (key: string, label: string, extra: Partial<import('./Crud').Field> = {}) => ({ key, label, type: 'text' as const, ...extra })
const active = { key: 'is_active', label: 'مفعّل', type: 'bool' as const, list: true }
const sort = { key: 'sort_order', label: 'الترتيب', type: 'number' as const, list: true }

export const categories: CrudConfig = { table: 'categories', title: 'الفئات', order: 'sort_order', defaults: { is_active: true, sort_order: 0 }, fields: [
  t('name_ar', 'الاسم (عربي)', { required: true, list: true }), t('name_en', 'الاسم (إنجليزي)', { required: true, list: true }), t('slug', 'الرابط (slug)', { required: true, list: true, hint: 'أحرف إنجليزية صغيرة وشرطات، مثال: air-conditioners' }),
  { key: 'description_ar', label: 'وصف (عربي)', type: 'textarea' }, { key: 'description_en', label: 'وصف (إنجليزي)', type: 'textarea' }, { key: 'image_url', label: 'الصورة', type: 'image', bucket: 'category-images', list: true }, sort, active] }
export const brands: CrudConfig = { table: 'brands', title: 'العلامات التجارية', order: 'sort_order', defaults: { is_active: true, sort_order: 0 }, fields: [
  t('name_ar', 'الاسم (عربي)', { required: true, list: true }), t('name_en', 'الاسم (إنجليزي)', { required: true, list: true }), t('slug', 'الرابط (slug)', { required: true }), { key: 'logo_url', label: 'الشعار', type: 'image', bucket: 'brand-images', list: true }, sort, active] }
export const banners: CrudConfig = { table: 'banners', title: 'البنرات', order: 'sort_order', preview: (r) => <BannerSlide b={r} lang="ar" />, defaults: { is_active: true, sort_order: 0, placement: 'hero', text_color: '#FFFFFF', overlay_color: '#142B4C', overlay_opacity: 35, button_bg: '#C8AD65', button_text_color: '#0D1D35', text_align: 'start' }, fields: [
  t('title_ar', 'العنوان (عربي)', { required: true, list: true }), t('title_en', 'العنوان (إنجليزي)'), { key: 'description_ar', label: 'الوصف (عربي)', type: 'textarea' }, { key: 'description_en', label: 'الوصف (إنجليزي)', type: 'textarea' },
  t('button_text_ar', 'نص الزر (عربي)'), t('button_text_en', 'نص الزر (إنجليزي)'), t('link_url', 'الرابط', { hint: 'مسار داخلي مثل /products?category=air-conditioners أو رابط كامل' }),
  { key: 'image_url', label: 'الصورة', type: 'image', bucket: 'banners', required: true, list: true }, { key: 'mobile_image_url', label: 'صورة الجوال', type: 'image', bucket: 'banners' },
  { key: 'text_color', label: 'لون النص', type: 'color', hint: 'اختر لوناً يظهر بوضوح فوق الصورة (أبيض للصور الداكنة، كحلي للصور الفاتحة)' },
  { key: 'overlay_color', label: 'لون الطبقة فوق الصورة', type: 'color', hint: 'طبقة شفافة فوق الصورة لتحسين قراءة النص' },
  { key: 'overlay_opacity', label: 'شفافية الطبقة (0 إلى 90)', type: 'number', hint: '0 = بدون طبقة، 35 = خفيفة، 60 = قوية' },
  { key: 'button_bg', label: 'لون الزر', type: 'color' }, { key: 'button_text_color', label: 'لون نص الزر', type: 'color' },
  { key: 'text_align', label: 'موضع النص', type: 'select', options: [['start', 'بداية السطر (يمين في العربية)'], ['center', 'وسط'], ['end', 'نهاية السطر (يسار في العربية)']] },
  { key: 'placement', label: 'الموضع', type: 'select', options: [['hero', 'البنر الرئيسي (أعلى الصفحة الرئيسية)'], ['promo_strip', 'بنر بين الأقسام (الصفحة الرئيسية)'], ['ac_section', 'غير مستخدم']], list: true },
  { key: 'starts_at', label: 'بداية الحملة', type: 'datetime' }, { key: 'ends_at', label: 'نهاية الحملة', type: 'datetime' }, sort, active] }
export const branches: CrudConfig = { table: 'branches', title: 'الفروع', order: 'sort_order', defaults: { is_active: true, sort_order: 0 }, fields: [
  t('name_ar', 'الاسم (عربي)', { required: true, list: true }), t('name_en', 'الاسم (إنجليزي)', { required: true }), t('address_ar', 'العنوان (عربي)', { required: true, list: true }), t('address_en', 'العنوان (إنجليزي)'),
  t('phone', 'الهاتف', { list: true }), t('maps_url', 'رابط خرائط جوجل'), t('working_hours_ar', 'ساعات العمل (عربي)'), t('working_hours_en', 'ساعات العمل (إنجليزي)'), sort, active] }
export const delivery: CrudConfig = { table: 'delivery_settings', title: 'مناطق التوصيل', order: 'sort_order', defaults: { is_active: false, sort_order: 0 }, fields: [
  t('city_ar', 'المدينة (عربي)', { required: true, list: true }), t('city_en', 'المدينة (إنجليزي)', { required: true }),
  { key: 'fee', label: 'رسوم التوصيل (ر.س)', type: 'number', list: true, hint: 'مطلوبة لتفعيل المنطقة. اكتب 0 للتوصيل المجاني (فقط إذا اعتمده المالك)' },
  { key: 'free_delivery_threshold', label: 'حد التوصيل المجاني (ر.س)', type: 'number' }, t('estimated_days_text_ar', 'مدة التوصيل (عربي)'), t('estimated_days_text_en', 'مدة التوصيل (إنجليزي)'),
  { key: 'conditions_ar', label: 'الشروط (عربي)', type: 'textarea' }, { key: 'conditions_en', label: 'الشروط (إنجليزي)', type: 'textarea' }, sort, active] }
export const installation: CrudConfig = { table: 'installation_services', title: 'خدمات التركيب', order: 'sort_order', defaults: { is_active: false, sort_order: 0 }, fields: [
  t('title_ar', 'العنوان (عربي)', { required: true, list: true }), t('title_en', 'العنوان (إنجليزي)', { required: true }), { key: 'description_ar', label: 'الوصف (عربي)', type: 'textarea' }, { key: 'description_en', label: 'الوصف (إنجليزي)', type: 'textarea' },
  { key: 'conditions_ar', label: 'الشروط (عربي)', type: 'textarea' }, { key: 'conditions_en', label: 'الشروط (إنجليزي)', type: 'textarea' }, { key: 'fee', label: 'رسوم التركيب (ر.س)', type: 'number', list: true }, sort, active] }
export const warranty: CrudConfig = { table: 'warranty_policies', title: 'سياسات الضمان', order: 'sort_order', defaults: { is_active: false, sort_order: 0 }, fields: [
  t('title_ar', 'العنوان (عربي)', { required: true, list: true }), t('title_en', 'العنوان (إنجليزي)', { required: true }), { key: 'description_ar', label: 'الوصف (عربي)', type: 'textarea' }, { key: 'description_en', label: 'الوصف (إنجليزي)', type: 'textarea' }, sort, active] }
export const payments: CrudConfig = { table: 'payment_methods', title: 'طرق الدفع', order: 'sort_order', canCreate: false, canDelete: false, fields: [
  t('name_ar', 'الاسم (عربي)', { list: true, required: true }), t('name_en', 'الاسم (إنجليزي)', { required: true }), { key: 'kind', label: 'النوع', type: 'select', options: [['online', 'إلكتروني'], ['offline', 'غير إلكتروني']], list: true, readOnlyOnEdit: true },
  { key: 'instructions_ar', label: 'تعليمات العميل (عربي)', type: 'textarea', hint: 'مثال للتحويل البنكي: بيانات الحساب. يكتبها المالك.' }, { key: 'instructions_en', label: 'تعليمات العميل (إنجليزي)', type: 'textarea' },
  { key: 'is_enabled', label: 'مفعّل', type: 'bool', list: true, hint: 'الطرق الإلكترونية لا تعمل في الطلبات حتى تُربط بوابة دفع وتُفعّل في إعدادات المتجر.' }, sort] }
export const coupons: CrudConfig = { table: 'coupons', title: 'كوبونات الخصم', defaults: { is_active: true, discount_type: 'percentage' }, fields: [
  t('code', 'الكود', { required: true, list: true }), { key: 'discount_type', label: 'نوع الخصم', type: 'select', required: true, options: [['percentage', 'نسبة مئوية'], ['fixed', 'مبلغ ثابت']], list: true },
  { key: 'discount_value', label: 'قيمة الخصم', type: 'number', required: true, list: true }, { key: 'min_order_value', label: 'الحد الأدنى للطلب', type: 'number' }, { key: 'max_discount_amount', label: 'أقصى خصم', type: 'number' },
  { key: 'usage_limit', label: 'حد الاستخدام', type: 'number' }, { key: 'starts_at', label: 'البداية', type: 'datetime' }, { key: 'ends_at', label: 'النهاية', type: 'datetime' }, t('description_ar', 'وصف'), active] }
export const messages: CrudConfig = { table: 'contact_messages', title: 'رسائل التواصل', canCreate: false, fields: [
  t('name', 'الاسم', { list: true, readOnlyOnEdit: true }), t('phone', 'الجوال', { list: true, readOnlyOnEdit: true }), t('email', 'البريد', { readOnlyOnEdit: true }), { key: 'message', label: 'الرسالة', type: 'textarea', list: true, readOnlyOnEdit: true },
  { key: 'status', label: 'الحالة', type: 'select', options: [['new', 'جديدة'], ['read', 'مقروءة'], ['resolved', 'تمت المعالجة']], list: true }] }
export const reviews: CrudConfig = { table: 'product_reviews', title: 'التقييمات', canCreate: false, fields: [
  t('reviewer_name', 'العميل', { list: true, readOnlyOnEdit: true }), { key: 'rating', label: 'التقييم', type: 'number', list: true, readOnlyOnEdit: true }, { key: 'comment', label: 'التعليق', type: 'textarea', list: true, readOnlyOnEdit: true },
  { key: 'status', label: 'الحالة', type: 'select', options: [['pending', 'بانتظار المراجعة'], ['published', 'منشور'], ['hidden', 'مخفي']], list: true, required: true }] }

export const homepage: CrudConfig = { table: 'homepage_sections', title: 'أقسام الصفحة الرئيسية (لماذا تختارنا + الشريط المتحرك)', order: 'sort_order', defaults: { is_active: true, sort_order: 0, section_key: 'why_' }, canDelete: true, fields: [
  t('section_key', 'المعرّف', { required: true, readOnlyOnEdit: true, hint: 'why_ مثل why_5 = بطاقة في «لماذا تختارنا». ticker_ مثل ticker_5 = رسالة في الشريط المتحرك تحت البنر (العنوان = الرسالة، والوصف = كلمة صغيرة قبلها مثل: عروض)' }),
  t('title_ar', 'العنوان (عربي)', { required: true, list: true }), t('title_en', 'العنوان (إنجليزي)', { list: true }),
  { key: 'body_ar', label: 'الوصف (عربي)', type: 'textarea', hint: 'اكتب فقط ما يعتمده المالك؛ لا تضف وعوداً غير مؤكدة' }, { key: 'body_en', label: 'الوصف (إنجليزي)', type: 'textarea' }, sort, active] }
const wrap = (cfg: CrudConfig) => () => <Crud cfg={cfg} />
export const Categories = wrap(categories); export const Brands = wrap(brands); export const Banners = wrap(banners); export const Branches = wrap(branches)
export const Delivery = wrap(delivery); export const Installation = wrap(installation); export const Warranty = wrap(warranty); export const Payments = wrap(payments)
export const Coupons = wrap(coupons); export const Messages = wrap(messages); export const Reviews = wrap(reviews)
export const Homepage = wrap(homepage)
