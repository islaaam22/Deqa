import { useRef, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
// Horizontal "switchable" row: swipe on phones, arrow buttons on desktop. Works in RTL and LTR.
export function ScrollRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const go = (dir: 1 | -1) => {
    const el = ref.current; if (!el) return
    const rtl = getComputedStyle(el).direction === 'rtl'
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' })
  }
  const btn = 'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white shadow-md transition hover:bg-navy-800 hover:text-white md:grid'
  return (
    <div className="relative">
      <button type="button" onClick={() => go(-1)} aria-label="Previous" className={`${btn} start-0 -translate-x-1/2 rtl:translate-x-1/2`}><ChevronLeft size={20} className="rtl:rotate-180" /></button>
      <div ref={ref} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:thin]">{children}</div>
      <button type="button" onClick={() => go(1)} aria-label="Next" className={`${btn} end-0 translate-x-1/2 rtl:-translate-x-1/2`}><ChevronRight size={20} className="rtl:rotate-180" /></button>
    </div>
  )
}
