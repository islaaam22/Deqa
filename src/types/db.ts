export interface Brand { id: string; slug: string; name_ar: string; name_en: string; logo_url: string | null; is_active: boolean; sort_order: number }
export interface Category { id: string; parent_id: string | null; slug: string; name_ar: string; name_en: string; description_ar: string | null; description_en: string | null; image_url: string | null; is_active: boolean; sort_order: number }
export interface ProductImage { id: string; product_id: string; url: string; alt_ar: string | null; alt_en: string | null; sort_order: number; is_primary: boolean }
export interface Product {
  id: string; slug: string; sku: string; brand_id: string | null; category_id: string | null
  name_ar: string; name_en: string; description_ar: string | null; description_en: string | null
  price: number; discount_price: number | null
  warranty_info_ar: string | null; warranty_info_en: string | null
  installation_available: boolean; cooling_capacity_btu: number | null; ac_type: string | null
  is_featured: boolean; is_active: boolean; sales_count: number; created_at: string
}
export interface ProductListItem extends Product {
  brands: Pick<Brand, 'name_ar' | 'name_en' | 'slug'> | null
  categories: Pick<Category, 'name_ar' | 'name_en' | 'slug'> | null
  product_images: Pick<ProductImage, 'url' | 'is_primary' | 'sort_order'>[]
  inventory: { quantity: number; variant_id: string | null }[]
}
export interface Banner { id: string; title_ar: string; title_en: string | null; description_ar: string | null; description_en: string | null; button_text_ar: string | null; button_text_en: string | null; link_url: string | null; image_url: string; mobile_image_url: string | null; placement: string; sort_order: number; text_color?: string; overlay_color?: string; overlay_opacity?: number; button_bg?: string; button_text_color?: string; text_align?: string }
export interface Branch { id: string; name_ar: string; name_en: string; address_ar: string; address_en: string | null; phone: string | null; maps_url: string | null; working_hours_ar: string | null; working_hours_en: string | null }
export interface DeliveryZone { id: string; city_ar: string; city_en: string; fee: number | null; free_delivery_threshold: number | null; estimated_days_text_ar: string | null; estimated_days_text_en: string | null; conditions_ar: string | null; conditions_en: string | null }
export interface PaymentMethod { code: string; name_ar: string; name_en: string; kind: 'online' | 'offline'; instructions_ar: string | null; instructions_en: string | null }
export interface InfoBlock { id: string; title_ar: string; title_en: string; description_ar: string | null; description_en: string | null; conditions_ar?: string | null; conditions_en?: string | null; fee?: number | null }
export interface StoreSettings { [key: string]: unknown }
