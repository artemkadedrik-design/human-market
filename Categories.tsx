import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { CATEGORIES } from '../data/seed'
import { useStore } from '../lib/store'
import { categoryCount } from '../lib/selectors'
import CategoryIcon from '../components/CategoryIcon'
import Reveal from '../components/Reveal'

export default function Categories() {
  const { db } = useStore()
  return (
    <div className="container-x py-14">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-lime">Categories</p>
      <h1 className="max-w-3xl text-4xl font-semibold sm:text-6xl">Ten worlds of human skill.</h1>
      <p className="mt-5 max-w-xl text-mute">Pick a category to see the people who work in it.</p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c, i) => {
          const services = db.services.filter((s) => s.category === c.id).length
          return (
            <Reveal key={c.id} delay={(i % 3) * 0.06}>
              <Link
                to={`/explore?category=${c.id}`}
                className="group card relative block h-full overflow-hidden p-7 transition hover:-translate-y-1 hover:border-lime/50"
              >
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-44 w-44 rounded-full bg-lime/0 blur-3xl transition-colors duration-500 group-hover:bg-lime/15" />
                <div className="flex items-start justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-panel text-lime transition group-hover:bg-lime group-hover:text-ink">
                    <CategoryIcon name={c.icon} size={26} />
                  </span>
                  <ArrowUpRight className="text-mute transition group-hover:text-lime" />
                </div>
                <h2 className="mt-10 text-2xl font-medium">{c.name}</h2>
                <p className="mt-2 text-sm text-mute">{c.blurb}</p>
                <p className="mt-6 text-xs uppercase tracking-widest text-mute">
                  {categoryCount(db, c.id)} specialists · {services} services
                </p>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </div>
  )
}
