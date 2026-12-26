import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX, Search, SlidersHorizontal } from 'lucide-react'
import { CATEGORIES } from '../data/seed'
import { useStore } from '../lib/store'
import { popularityOf, ratingOf, servicesOf, startingPrice } from '../lib/selectors'
import TalentCard from '../components/TalentCard'

type Sort = 'rating' | 'popular' | 'price'

export default function Explore() {
  const { db } = useStore()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const sort = (params.get('sort') as Sort) || 'rating'
  const min = params.get('min') ?? ''
  const max = params.get('max') ?? ''
  const exchange = params.get('exchange') === '1'

  const setParam = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  // Search text is kept locally and pushed to the URL with a short delay.
  const [text, setText] = useState(q)
  useEffect(() => setText(q), [q])
  useEffect(() => {
    if (text === q) return
    const t = setTimeout(() => setParam('q', text), 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const lo = min === '' || Number.isNaN(Number(min)) ? null : Number(min)
    const hi = max === '' || Number.isNaN(Number(max)) ? null : Number(max)
    const list = db.users
      .filter((u) => {
        const svcs = servicesOf(db, u.id)
        if (category && u.category !== category && !svcs.some((s) => s.category === category)) return false
        if (needle) {
          const hay = [
            u.name, u.headline, u.bio, u.location, u.category, ...u.skills,
            ...svcs.flatMap((s) => [s.title, s.description]),
            ...u.portfolio.flatMap((p) => [p.title, p.description]),
          ]
            .join(' ')
            .toLowerCase()
          // Каждое слово запроса должно встречаться где-то в анкете (ё = е).
          const norm = hay.replace(/ё/g, 'е')
          if (!needle.replace(/ё/g, 'е').split(/\s+/).every((w) => norm.includes(w))) return false
        }
        if (exchange && !svcs.some((s) => s.exchangeOpen)) return false
        if (lo !== null || hi !== null) {
          const inRange = svcs.some((s) => (lo === null || s.price >= lo) && (hi === null || s.price <= hi))
          if (!inRange) return false
        }
        return true
      })
      .map((u) => ({
        user: u,
        ...ratingOf(db, u.id),
        from: startingPrice(db, u.id),
        pop: popularityOf(db, u),
      }))
    list.sort((a, b) => {
      if (sort === 'popular') return b.pop - a.pop
      if (sort === 'price') return (a.from ?? 1e9) - (b.from ?? 1e9)
      return b.avg - a.avg || b.count - a.count
    })
    return list
  }, [db, q, category, min, max, exchange, sort])

  const filtersActive = !!(q || category || min || max || exchange)
  const clear = () => {
    setText('')
    setParams({}, { replace: true })
  }

  return (
    <div className="container-x py-14">
      <div className="mb-10">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-lime">Explore</p>
        <h1 className="text-4xl font-semibold sm:text-6xl">Find the right person.</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="card h-fit space-y-6 p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-medium">
              <SlidersHorizontal size={16} className="text-lime" /> Filters
            </p>
            {filtersActive && (
              <button type="button" onClick={clear} className="text-xs text-mute underline hover:text-lime">
                Clear all
              </button>
            )}
          </div>

          <div>
            <label className="label" htmlFor="q">Search</label>
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
              <input
                id="q"
                className="input !pl-10"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Описание, навык, город…"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="category">Category</label>
            <select
              id="category"
              className="input"
              value={category}
              onChange={(e) => setParam('category', e.target.value)}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <span className="label">Price (USD)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                inputMode="numeric"
                aria-label="Minimum price"
                className="input"
                placeholder="Min"
                value={min}
                onChange={(e) => setParam('min', e.target.value)}
              />
              <input
                type="number"
                min={0}
                inputMode="numeric"
                aria-label="Maximum price"
                className="input"
                placeholder="Max"
                value={max}
                onChange={(e) => setParam('max', e.target.value)}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                ['Under $100', '', '100'],
                ['$100–300', '100', '300'],
                ['$300+', '300', ''],
              ].map(([label, lo, hi]) => (
                <button
                  key={label}
                  type="button"
                  className="chip transition hover:border-lime/60 hover:text-lime"
                  onClick={() => {
                    setParam('min', lo)
                    setParam('max', hi)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#C6FF5E]"
              checked={exchange}
              onChange={(e) => setParam('exchange', e.target.checked ? '1' : '')}
            />
            Open to skill exchange
          </label>

          <div>
            <label className="label" htmlFor="sort">Sort by</label>
            <select id="sort" className="input" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
              <option value="rating">Rating</option>
              <option value="popular">Popularity</option>
              <option value="price">Price: low to high</option>
            </select>
          </div>
        </aside>

        <section aria-live="polite">
          <p className="mb-5 text-sm text-mute">
            {results.length} specialist{results.length === 1 ? '' : 's'} found
          </p>
          {results.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map(({ user }, i) => (
                <TalentCard key={user.id} user={user} index={i} />
              ))}
            </div>
          ) : (
            <div className="card grid place-items-center px-6 py-20 text-center">
              <SearchX size={36} className="text-mute" />
              <p className="mt-4 text-lg font-medium">Nobody matches these filters</p>
              <p className="mt-1 text-sm text-mute">Try a different keyword or widen the price range.</p>
              <button type="button" className="btn btn-ghost mt-6" onClick={clear}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
