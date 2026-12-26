import { Star } from 'lucide-react'

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? 'fill-lime text-lime' : 'text-line'}
        />
      ))}
    </span>
  )
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} star${i > 1 ? 's' : ''}`}
          onClick={() => onChange(i)}
          className="rounded p-0.5 transition hover:scale-110"
        >
          <Star size={24} className={i <= value ? 'fill-lime text-lime' : 'text-line'} />
        </button>
      ))}
    </div>
  )
}

export function RatingLine({ avg, count }: { avg: number; count: number }) {
  if (!count) return <span className="text-xs text-mute">No reviews yet</span>
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Star size={14} className="fill-lime text-lime" />
      <span className="font-medium">{avg.toFixed(1)}</span>
      <span className="text-mute">({count})</span>
    </span>
  )
}
