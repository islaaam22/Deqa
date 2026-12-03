import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Empty, ErrorState, Loading } from '@/components/ui/States'

export interface Field { key: string; label: string; type?: 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'datetime' | 'image' | 'color'; required?: boolean; options?: [string, string][]; bucket?: string; list?: boolean; hint?: string; readOnlyOnEdit?: boolean }
export interface CrudConfig { preview?: (row: any) => import('react').ReactNode; table: string; title: string; fields: Field[]; order?: string; defaults?: Record<string, unknown>; canDelete?: boolean; canCreate?: boolean }

const input = 'w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-navy-800'
export const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')

export async function uploadImage(bucket: string, file: File): Promise<{ url: string; path: string }> {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type)) throw new Error('نوع الملف غير مدعوم (JPG, PNG, WebP)')
  if (file.size > 5 * 1024 * 1024) throw new Error('حجم الصورة يتجاوز 5 ميجابايت')
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error(error.message)
  return { url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl, path }
}

export default function Crud({ cfg }: { cfg: CrudConfig }) {
  const qc = useQueryClient()
  const key = ['admin', cfg.table]
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: key, queryFn: async () => { const { data, error } = await supabase.from(cfg.table).select('*').order(cfg.order ?? 'created_at', { ascending: !!cfg.order && cfg.order !== 'created_at' }); if (error) throw error; return data as any[] } })
  const [edit, setEdit] = useState<any | null>(null)
  const [err, setErr] = useState('')
  const pk = cfg.table === 'payment_methods' ? 'code' : cfg.table === 'store_settings' ? 'key' : 'id'

  const save = useMutation({
    mutationFn: async (row: any) => {
      const payload: any = {}
      for (const f of cfg.fields) {
        let v = row[f.key]
        if (f.type === 'number') v = v === '' || v == null ? null : Number(v)
        else if (f.type === 'bool') v = !!v
        else if (f.type === 'datetime') v = v ? new Date(v).toISOString() : null
        else if (typeof v === 'string') v = v.trim() === '' ? (f.required ? '' : null) : v.trim()
        if (f.type === 'color' && v && !/^#[0-9a-fA-F]{6}$/.test(String(v))) throw new Error(`لون غير صالح (مثال #142B4C): ${f.label}`)
        if (f.required && (v === '' || v == null)) throw new Error(`الحقل مطلوب: ${f.label}`)
        if (f.type === 'number' && v != null && Number.isNaN(v)) throw new Error(`قيمة رقمية غير صالحة: ${f.label}`)
        payload[f.key] = v
      }
      const isNew = !row.__existing
      const q = isNew ? supabase.from(cfg.table).insert(payload) : supabase.from(cfg.table).update(payload).eq(pk, row[pk])
      const { error } = await q
      if (error) throw new Error(error.message)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries(); setEdit(null); setErr('') },
    onError: (e: Error) => { setErr(e.message); window.scrollTo({ top: 0, behavior: 'smooth' }) },
  })
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from(cfg.table).delete().eq(pk, id); if (error) throw new Error(error.message) },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }), onError: (e: Error) => alert(e.message),
  })
  const cols = cfg.fields.filter((f) => f.list)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-xl font-bold text-navy-800">{cfg.title}</h1>
        {cfg.canCreate !== false && !edit && <button onClick={() => { setErr(''); setEdit({ ...cfg.defaults }) }} className="rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white">إضافة</button>}</div>
      {edit && (
        <form onSubmit={(e) => { e.preventDefault(); save.mutate(edit) }} className="grid gap-3 rounded-xl border border-line p-4 md:grid-cols-2">
          {err && <p role="alert" className="sticky top-2 z-10 rounded-lg bg-red-50 p-3 text-sm text-red-700 shadow md:col-span-2">{err}</p>}
          {cfg.preview && <div className="md:col-span-2"><p className="mb-1 text-sm font-medium">معاينة مباشرة</p><div className="overflow-hidden rounded-xl border border-line">{cfg.preview(edit)}</div></div>}
          {cfg.fields.map((f) => (
            <div key={f.key} className={f.type === 'textarea' || f.type === 'image' ? 'md:col-span-2' : ''}>
              <label className="mb-1 block text-sm">{f.label}{f.required && ' *'}</label>
              {f.type === 'textarea' ? <textarea rows={3} className={input} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                : f.type === 'bool' ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit[f.key]} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.checked })} />نعم</label>
                : f.type === 'select' ? <select className={input} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })}><option value="">—</option>{f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : f.type === 'datetime' ? <input type="datetime-local" className={input} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                : f.type === 'color' ? (
                  <div className="flex items-center gap-2"><input type="color" aria-label={f.label} className="h-10 w-12 cursor-pointer rounded border border-line bg-white p-1" value={/^#[0-9a-fA-F]{6}$/.test(edit[f.key] ?? '') ? edit[f.key] : '#000000'} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value.toUpperCase() })} />
                    <input dir="ltr" className={input} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} /></div>)
                : f.type === 'image' ? (
                  <div className="flex items-center gap-3">{edit[f.key] && <img src={edit[f.key]} alt="" className="h-16 w-16 rounded border border-line object-contain" />}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const r = await uploadImage(f.bucket!, file); setEdit({ ...edit, [f.key]: r.url, storage_path: r.path }) } catch (x: any) { setErr(x.message) } }} />
                    {edit[f.key] && <button type="button" onClick={() => setEdit({ ...edit, [f.key]: '' })} className="text-xs text-red-700">إزالة</button>}</div>)
                : <input type={f.type === 'number' ? 'number' : 'text'} step={f.type === 'number' ? 'any' : undefined} dir={f.type === 'number' ? 'ltr' : undefined} disabled={f.readOnlyOnEdit && !!edit.__existing} className={input} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />}
              {f.hint && <p className="mt-1 text-xs text-ink/50">{f.hint}</p>}
            </div>))}
          <div className="flex gap-2 md:col-span-2"><button disabled={save.isPending} className="rounded-lg bg-navy-800 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">حفظ</button><button type="button" onClick={() => setEdit(null)} className="rounded-lg border border-line px-5 text-sm">إلغاء</button></div>
        </form>)}
      {isLoading ? <Loading /> : isError ? <ErrorState onRetry={refetch} /> : !data?.length ? <Empty text="لا توجد سجلات" /> : (
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-line text-start text-ink/60">{cols.map((c) => <th key={c.key} className="px-2 py-2 text-start font-medium">{c.label}</th>)}<th /></tr></thead>
          <tbody>{data.map((r) => (
            <tr key={r[pk]} className="border-b border-line/60">{cols.map((c) => <td key={c.key} className="px-2 py-2">{c.type === 'color' ? <span className="inline-block h-5 w-5 rounded border border-line align-middle" style={{ background: r[c.key] }} /> : c.type === 'bool' ? (r[c.key] ? '✓' : '—') : c.type === 'image' ? (r[c.key] ? <img src={r[c.key]} alt="" className="h-10 w-10 object-contain" /> : '') : c.type === 'select' ? (c.options?.find(([v]) => v === r[c.key])?.[1] ?? r[c.key]) : String(r[c.key] ?? '')}</td>)}
              <td className="whitespace-nowrap px-2 py-2 text-end"><button onClick={() => { setErr(''); setEdit({ ...r, ...Object.fromEntries(cfg.fields.filter((f) => f.type === 'datetime').map((f) => [f.key, toLocal(r[f.key])])), __existing: true }) }} className="text-gold-600 hover:underline">تعديل</button>
                {cfg.canDelete !== false && <button onClick={() => { if (confirm('تأكيد الحذف؟ لا يمكن التراجع.')) del.mutate(r[pk]) }} className="ms-3 text-red-700 hover:underline">حذف</button>}</td></tr>))}</tbody></table></div>)}
    </div>
  )
}
