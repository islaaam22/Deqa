import { Star } from 'lucide-react'
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value)
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} className={n <= full ? 'fill-gold-500 text-gold-500' : 'text-line'} />)}
    </span>
  )
}
