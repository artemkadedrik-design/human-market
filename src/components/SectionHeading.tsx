import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

export default function SectionHeading({
  eyebrow,
  title,
  link,
  children,
}: {
  eyebrow: string
  title: string
  link?: { to: string; label: string }
  children?: ReactNode
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-lime">{eyebrow}</p>
        <h2 className="text-3xl font-semibold sm:text-5xl">{title}</h2>
        {children && <p className="mt-4 text-mute">{children}</p>}
      </div>
      {link && (
        <Link to={link.to} className="group inline-flex items-center gap-1 text-sm text-mute transition hover:text-lime">
          {link.label}
          <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
