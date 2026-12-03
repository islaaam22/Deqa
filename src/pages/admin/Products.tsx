import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { uploadImage } from './Crud'
import { formatPrice } from '@/utils/format'

const input = 'w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-navy-800'
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const num = (v: any) => (v === '' || v == null ? null : Number(v))
const SELECT = '*, brands(name_ar), categories(name_ar), product_images(*), product_specifications(*), inventory(quantity,variant_id)'

export default function Products() {
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<any | null>(null)
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin', 'products'], queryFn: async () => { const { data, error } = await supabase.from('products').select(SELECT).order('created_at', { ascending: false }); if (error) throw error; return data as any[] } })
  const { data: brands } = useQuery({ queryKey: ['admin', 'brands'], queryFn: async () => (await supabase.from('brands').select('id,name_ar').order('name_ar')).data ?? [] })
  const { data: cats } = useQuery({ queryKey: ['admin', 'categories'], queryFn: async () => (await supabase.from('categories').select('id,name_ar').order('sort_order')).data ?? [] })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['admin'] }); qc.invalidateQueries({ queryKey: ['products'] }) }

  const del = useMutation({
    mutationFn: async (p: any) => {
      const paths = (p.product_images ?? []).map((i: any) => i.storage_path).filter(Boolean)
      const { error } = await supabase.from('products').delete().eq('id', p.id)
      if (error) throw new Error(error.message.includes('violates') ? 'لا يمكن حذف منتج مرتبط بسجلات. عطّله بدلاً من حذفه.' : error.message)
      if (paths.length) await supabase.storage.from('product-images').remove(paths)
    }, onSuccess: refresh, onError: (e: Error) => alert(e.message),
  })
  const feature = useMutation({ mutationFn: async (p: any) => { const { error } = await supabase.from('products').update({ is_featured: !p.is_featured }).eq('id', p.id); if (error) throw new Error(error.message) }, onSuccess: refresh, onError: (e: Error) => alert(e.message) })
  const list = (data ?? []).filter((p) => !q || [p.name_ar, p.name_en, p.sku].some((x) => x?.toLowerCase().includes(q.toLowerCase())))
  if (edit) return <ProductForm initial={edit} brands={brands ?? []} cats={cats ?? []} onClose={() => { setEdit(null); refresh() }} />
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-bold text-navy-800">المنتجات</h1>
        <div className="flex gap-2"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم أو SKU" className={`${input} w-56`} /><button onClick={() => setEdit({ is_active: true, is_featured: false, installation_available: false, product_images: [], product_specifications: [] })} className="rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white">منتج جديد</button></div></div>
      {isLoading ? <Loading /> : isError ? <ErrorState onRetry={refetch} /> : !list.length ? <Empty text="لا توجد منتجات" /> : (
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-line text-ink/60">{['', 'المنتج', 'SKU', 'السعر', 'المخزون', 'الحالة', ''].map((h, i) => <th key={i} className="px-2 py-2 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody>{list.map((p) => { const im = [...p.product_images].sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary))[0]; const stock = p.inventory.find((i: any) => !i.variant_id)?.quantity ?? 0
            return (<tr key={p.id} className="border-b border-line/60"><td className="px-2 py-2">{im && <img src={im.url} alt="" className="h-10 w-10 object-contain" />}</td>
              <td className="px-2 py-2">{p.name_ar}<br /><span className="text-xs text-ink/50">{p.brands?.name_ar} · {p.categories?.name_ar}</span></td><td dir="ltr" className="px-2 py-2">{p.sku}</td>
              <td className="px-2 py-2">{formatPrice(Number(p.discount_price ?? p.price), 'ar')}</td><td className="px-2 py-2">{stock}</td><td className="px-2 py-2">{p.is_active ? 'مفعّل' : 'معطّل'}<br /><button onClick={() => feature.mutate(p)} aria-pressed={!!p.is_featured} title="يظهر المنتج المميز في قسم «منتجات مميزة» بالصفحة الرئيسية" className={`mt-1 rounded-full border px-2 py-0.5 text-xs transition ${p.is_featured ? 'border-gold-500 bg-gold-100 text-navy-900' : 'border-line text-ink/60 hover:border-gold-500'}`}>{p.is_featured ? '★ مميز' : '☆ تمييز'}</button></td>
              <td className="whitespace-nowrap px-2 py-2 text-end"><button onClick={() => setEdit(p)} className="text-gold-600 hover:underline">تعديل</button><button onClick={() => { if (confirm(`حذف "${p.name_ar}" نهائياً؟`)) del.mutate(p) }} className="ms-3 text-red-700 hover:underline">حذف</button></td></tr>) })}</tbody></table></div>)}
    </div>
  )
}

function ProductForm({ initial, brands, cats, onClose }: { initial: any; brands: any[]; cats: any[]; onClose: () => void }) {
  const isNew = !initial.id
  const [f, setF] = useState<any>({ ...initial })
  const [images, setImages] = useState<any[]>(initial.product_images ?? [])
  const [specs, setSpecs] = useState<any[]>(initial.product_specifications ?? [])
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }))
  const T = ({ k, l, ltr, type = 'text', req }: { k: string; l: string; ltr?: boolean; type?: string; req?: boolean }) => (<div><label className="mb-1 block text-sm">{l}{req && ' *'}</label><input type={type} step={type === 'number' ? 'any' : undefined} dir={ltr ? 'ltr' : undefined} className={input} value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} /></div>)

  async function save() {
    setErr('')
    for (const [k, l] of [['name_ar', 'الاسم عربي'], ['name_en', 'الاسم إنجليزي'], ['sku', 'SKU'], ['price', 'السعر']] as const) if (f[k] === undefined || f[k] === '' || f[k] === null) return fail(`الحقل مطلوب: ${l}`)
    const price = Number(f.price); const disc = num(f.discount_price)
    if (!(price >= 0)) return fail('السعر غير صالح')
    if (disc != null && !(disc >= 0 && disc < price)) return fail('سعر الخصم يجب أن يكون أقل من السعر الأصلي')
    setBusy(true)
    try {
      const row = { name_ar: f.name_ar.trim(), name_en: f.name_en.trim(), sku: f.sku.trim(), slug: (f.slug?.trim() || slugify(f.name_en) || slugify(f.sku)), brand_id: f.brand_id || null, category_id: f.category_id || null,
        description_ar: f.description_ar?.trim() || null, description_en: f.description_en?.trim() || null, price, discount_price: disc, warranty_info_ar: f.warranty_info_ar?.trim() || null, warranty_info_en: f.warranty_info_en?.trim() || null,
        installation_available: !!f.installation_available, cooling_capacity_btu: num(f.cooling_capacity_btu), ac_type: f.ac_type?.trim() || null, is_featured: !!f.is_featured, is_active: !!f.is_active }
      let id = initial.id
      if (isNew) { const { data, error } = await supabase.from('products').insert(row).select('id').single(); if (error) throw new Error(error.message); id = data.id }
      else { const { error } = await supabase.from('products').update(row).eq('id', id); if (error) throw new Error(error.message) }
      // images: persist order / primary / new rows; remove deleted rows
      const keep = images.filter((i) => i.id).map((i) => i.id)
      const removed = (initial.product_images ?? []).filter((i: any) => !keep.includes(i.id))
      if (removed.length) { await supabase.from('product_images').delete().in('id', removed.map((i: any) => i.id)); const paths = removed.map((i: any) => i.storage_path).filter(Boolean); if (paths.length) await supabase.storage.from('product-images').remove(paths) }
      { const { error } = await supabase.from('product_images').update({ is_primary: false }).eq('product_id', id); if (error) throw new Error(error.message) } // avoids unique-primary clash while re-ordering
      for (let n = 0; n < images.length; n++) {
        const im = images[n]; const rowImg = { product_id: id, url: im.url, storage_path: im.storage_path ?? null, sort_order: n, is_primary: n === 0 }
        const { error } = im.id ? await supabase.from('product_images').update(rowImg).eq('id', im.id) : await supabase.from('product_images').insert(rowImg)
        if (error) throw new Error(error.message)
      }
      { const { error } = await supabase.from('product_specifications').delete().eq('product_id', id); if (error) throw new Error(error.message) }
      const goodSpecs = specs.filter((s) => s.label_ar?.trim() && s.value_ar?.trim())
      if (goodSpecs.length) { const { error } = await supabase.from('product_specifications').insert(goodSpecs.map((s, n) => ({ product_id: id, label_ar: s.label_ar.trim(), label_en: s.label_en?.trim() || s.label_ar.trim(), value_ar: s.value_ar.trim(), value_en: s.value_en?.trim() || s.value_ar.trim(), sort_order: n }))); if (error) throw new Error(error.message) }
      onClose()
    } catch (e: any) { fail(e.message.includes('duplicate') ? 'SKU أو الرابط (slug) مستخدم من قبل' : e.message) } finally { setBusy(false) }
  }
  const fail = (m: string) => { setErr(m); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const [uploading, setUploading] = useState(false)
  async function addImages(files: FileList | null) {
    if (!files?.length) return
    setUploading(true); setErr('')
    try {
      let list = images
      for (const file of Array.from(files)) {
        const r = await uploadImage('product-images', file)
        let item: any = { url: r.url, storage_path: r.path }
        if (initial.id) { // existing product: save the image row right away so it can never be lost
          const { data, error } = await supabase.from('product_images').insert({ product_id: initial.id, url: r.url, storage_path: r.path, sort_order: list.length, is_primary: list.length === 0 }).select('*').single()
          if (error) throw new Error('تم رفع الصورة لكن تعذر حفظها: ' + error.message)
          item = data
        }
        list = [...list, item]; setImages(list)
      }
    } catch (e: any) { fail(e.message) } finally { setUploading(false) }
  }
  async function removeImage(i: number) {
    const im = images[i]
    if (im.id) { const { error } = await supabase.from('product_images').delete().eq('id', im.id); if (error) return fail(error.message) }
    if (im.storage_path) await supabase.storage.from('product-images').remove([im.storage_path])
    setImages((x) => x.filter((_, j) => j !== i))
  }
  const move = (i: number, d: number) => setImages((x) => { const a = [...x]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a })

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-navy-800">{isNew ? 'منتج جديد' : 'تعديل المنتج'}</h1>
      {err && <p role="alert" className="sticky top-2 z-10 rounded-lg bg-red-50 p-3 text-sm text-red-700 shadow">{err}</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {T({k:"name_ar", l:"الاسم (عربي)", req:true})}{T({k:"name_en", l:"الاسم (إنجليزي)", req:true})}{T({k:"sku", l:"SKU", ltr:true, req:true})}{T({k:"slug", l:"الرابط (slug) — اختياري", ltr:true})}
        <div><label className="mb-1 block text-sm">العلامة التجارية</label><select className={input} value={f.brand_id ?? ''} onChange={(e) => set('brand_id', e.target.value)}><option value="">—</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name_ar}</option>)}</select></div>
        <div><label className="mb-1 block text-sm">الفئة</label><select className={input} value={f.category_id ?? ''} onChange={(e) => set('category_id', e.target.value)}><option value="">—</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></div>
        {T({k:"price", l:"السعر (ر.س)", type:"number", ltr:true, req:true})}{T({k:"discount_price", l:"سعر بعد الخصم (ر.س)", type:"number", ltr:true})}
        {T({k:"cooling_capacity_btu", l:"القدرة التبريدية BTU (للمكيفات)", type:"number", ltr:true})}{T({k:"ac_type", l:"نوع المكيف (للمكيفات)"})}
        <div className="md:col-span-2"><label className="mb-1 block text-sm">الوصف (عربي)</label><textarea rows={3} className={input} value={f.description_ar ?? ''} onChange={(e) => set('description_ar', e.target.value)} /></div>
        <div className="md:col-span-2"><label className="mb-1 block text-sm">الوصف (إنجليزي)</label><textarea rows={3} className={input} value={f.description_en ?? ''} onChange={(e) => set('description_en', e.target.value)} /></div>
        {T({k:"warranty_info_ar", l:"معلومات الضمان (عربي)"})}{T({k:"warranty_info_en", l:"معلومات الضمان (إنجليزي)"})}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.installation_available} onChange={(e) => set('installation_available', e.target.checked)} />التركيب متاح</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />منتج مميز</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.is_active} onChange={(e) => set('is_active', e.target.checked)} />مفعّل (ظاهر في المتجر)</label>
      </div>
      <section><h2 className="mb-2 font-bold text-navy-800">الصور <span className="text-xs font-normal text-ink/50">(الأولى هي الرئيسية)</span></h2>
        <div className="flex flex-wrap gap-3">{images.map((im, i) => (<div key={im.id ?? im.url} className="w-28 rounded-lg border border-line p-2 text-center"><img src={im.url} alt="" className="h-20 w-full object-contain" />
          <div className="mt-1 flex justify-between text-xs"><button onClick={() => move(i, -1)} aria-label="up">→</button><button onClick={() => removeImage(i)} className="text-red-700">حذف</button><button onClick={() => move(i, 1)} aria-label="down">←</button></div></div>))}</div>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => { addImages(e.target.files); e.target.value = '' }} className="mt-3 text-sm" />
        {uploading && <p className="mt-1 text-xs text-ink/60">جارٍ رفع الصورة…</p>}
        {isNew && images.length > 0 && <p className="mt-1 text-xs text-ink/60">الصور تُحفظ مع المنتج عند الضغط على «حفظ».</p>}</section>
      <section><h2 className="mb-2 font-bold text-navy-800">المواصفات</h2>
        {specs.map((s, i) => (<div key={i} className="mb-2 grid grid-cols-2 gap-2 md:grid-cols-5">
          {(['label_ar', 'value_ar', 'label_en', 'value_en'] as const).map((k) => <input key={k} placeholder={{ label_ar: 'العنوان (عربي)', value_ar: 'القيمة (عربي)', label_en: 'Label (EN)', value_en: 'Value (EN)' }[k]} className={input} value={s[k] ?? ''} onChange={(e) => setSpecs((x) => x.map((y, j) => (j === i ? { ...y, [k]: e.target.value } : y)))} />)}
          <button onClick={() => setSpecs((x) => x.filter((_, j) => j !== i))} className="text-sm text-red-700">حذف</button></div>))}
        <button onClick={() => setSpecs((x) => [...x, {}])} className="text-sm text-gold-600 hover:underline">+ إضافة مواصفة</button></section>
      {!isNew && <p className="text-xs text-ink/60">تعديل الكمية في صفحة «المخزون» (يُسجّل في سجل الحركات).</p>}
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="flex gap-2"><button disabled={busy} onClick={save} className="rounded-lg bg-navy-800 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? '…' : 'حفظ'}</button><button onClick={onClose} className="rounded-lg border border-line px-6 text-sm">إلغاء</button></div>
    </div>
  )
}
