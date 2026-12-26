/** Generated avatar (no external images, so nothing can break after publishing). */
export default function Avatar({
  name,
  hue,
  size = 48,
  className = '',
}: {
  name: string
  hue: number
  size?: number
  className?: string
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <div
      aria-hidden
      className={`relative shrink-0 overflow-hidden rounded-full ring-1 ring-white/10 ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, hsl(${hue} 70% 58%), hsl(${(hue + 50) % 360} 60% 22%))`,
      }}
    >
      <span
        className="absolute inset-0 grid place-items-center font-semibold text-white/95"
        style={{ fontSize: Math.round(size * 0.36) }}
      >
        {initials}
      </span>
    </div>
  )
}
