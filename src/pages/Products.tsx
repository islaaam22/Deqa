import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { useCategories, useProducts } from '@/hooks/useQueries'
import { useDebounce } from '@/hooks/useDebounce'
import { ProductCard } from '@/components/ui/ProductCard'
import { Empty, ErrorState, Loading } from '@/components/ui/States'
import { pick } from '@/utils/format'
import type { ProductSort } from '@/services/catalog'

const PAGE = 12
export default function Products() {
  const { t, i18n } = useTranslation()
  const [sp, setSp] = useSearchParams()
  const { data: cats } = useCategories()
  const [search, setSearch] = useState(sp.get('q') ?? '')
  const dSearch = useDebounce(search)
  useEffect(() => { setSearch(sp.get('q') ?? '') }, [sp.get('q')]) // eslint-disable-line

  const set = (k: string, v: string | null) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); n.delete('page'); setSp(n, { replace: true }) }
  useEffect(() => { if ((sp.get('q') ?? '') !== dSearch) set('q', dSearch || null) }, [dSearch]) // eslint-disable-line

  const page = Math.max(1, Number(sp.get('page') ?? 1))
  const min = sp.get('min') ? Number(sp.get('min')) : undefined
  const max = sp.get('max') ? Number(sp.get('max')) : undefined
  const { data, isLoading, isError, refetch, isFetching } = useProducts({
    search: sp.get('q') ?? undefined, categorySlug: sp.get('category') ?? undefined,
    featured: sp.get('featured') === '1', onlyDiscounted: sp.get('discounted') === '1', onlyInStock: sp.get('instock') === '1',
    minPrice: Number.isFinite(min) ? min : undefined, maxPrice: Number.isFinite(max) ? max : undefined,
    sort: (sp.get('sort') as ProductSort) ?? 'newest', page, pageSize: PAGE,
  })
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE))
  const lang = i18n.language

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[240px_1fr]">
      <aside className="space-y-5 text-sm">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('common.search')} aria-label={t('common.search')} className="w-full rounded-lg border border-line px-3 py-2" />
        <div>
          <h3 className="mb-2 font-semibold text-navy-800">{lang === 'ar' ? 'الفئة' : 'Category'}</h3>
          <select value={sp.get('category') ?? ''} onChange={(e) => set('category', e.target.value || null)} className="w-full rounded-lg border border-line px-3 py-2">
            <option value="">{lang === 'ar' ? 'الكل' : 'All'}</option>
            {cats?.map((c) => <option key={c.id} value={c.slug}>{pick(c as any, 'name', lang)}</option>)}
          </select>
        </div>
        <div>
          <h3 className="mb-2 font-semibold text-navy-800">{lang === 'ar' ? 'السعر (ر.س)' : 'Price (SAR)'}</h3>
          <div className="flex gap-2">
            <input type="number" min={0} defaultValue={sp.get('min') ?? ''} onBlur={(e) => set('min', e.target.value || null)} placeholder={lang === 'ar' ? 'من' : 'Min'} className="w-full rounded-lg border border-line px-3 py-2" />
            <input type="number" min={0} defaultValue={sp.get('max') ?? ''} onBlur={(e) => set('max', e.target.value || null)} placeholder={lang === 'ar' ? 'إلى' : 'Max'} className="w-full rounded-lg border border-line px-3 py-2" />
          </div>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={sp.get('discounted') === '1'} onChange={(e) => set('discounted', e.target.checked ? '1' : null)} />{lang === 'ar' ? 'عروض وخصومات فقط' : 'Discounted only'}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={sp.get('instock') === '1'} onChange={(e) => set('instock', e.target.checked ? '1' : null)} />{lang === 'ar' ? 'المتوفر فقط' : 'In stock only'}</label>
      </aside>
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-ink/60">{data ? `${data.total}` : ''} {isFetching && '…'}</span>
          <select value={sp.get('sort') ?? 'newest'} onChange={(e) => set('sort', e.target.value)} aria-label="Sort" className="rounded-lg border border-line px-3 py-2 text-sm">
            <option value="newest">{lang === 'ar' ? 'الأحدث' : 'Newest'}</option>
            <option value="popular">{lang === 'ar' ? 'الأكثر مبيعاً' : 'Most popular'}</option>
            <option value="price_asc">{lang === 'ar' ? 'السعر: من الأقل' : 'Price: low to high'}</option>
            <option value="price_desc">{lang === 'ar' ? 'السعر: من الأعلى' : 'Price: high to low'}</option>
          </select>
        </div>
        {isLoading ? <Loading /> : isError ? <ErrorState onRetry={refetch} /> : !data?.items.length ? <Empty text={lang === 'ar' ? 'لا توجد منتجات مطابقة' : 'No matching products'} /> : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{data.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
        {pages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => { const x = new URLSearchParams(sp); x.set('page', String(n)); setSp(x); window.scrollTo({ top: 0 }) }}
                aria-current={n === page} className={`h-9 w-9 rounded-lg text-sm ${n === page ? 'bg-navy-800 text-white' : 'border border-line hover:bg-surface'}`}>{n}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
