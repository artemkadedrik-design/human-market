import { Link } from 'react-router-dom'
import { ArrowLeftRight } from 'lucide-react'
import { useStore } from '../lib/store'
import { popularityOf, ratingOf, userById } from '../lib/selectors'
import { timeAgo } from '../lib/format'
import Avatar from '../components/Avatar'
import Reveal from '../components/Reveal'
import { RatingLine, Stars } from '../components/Stars'

export default function Community() {
  const { db } = useStore()

  const latest = [...db.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
  const members = db.users
    .map((u) => ({ user: u, pop: popularityOf(db, u), ...ratingOf(db, u.id) }))
    .sort((a, b) => b.pop - a.pop)
    .slice(0, 6)
  const swaps = db.services.filter((s) => s.exchangeOpen).slice(0, 6)

  return (
    <div className="container-x py-14">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-lime">Community</p>
      <h1 className="max-w-3xl text-4xl font-semibold sm:text-6xl">People helping people.</h1>
      <p className="mt-5 max-w-xl text-mute">What members are saying, who is most active and who is ready to swap skills.</p>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-5 text-xl font-medium">Latest reviews</h2>
          <div className="space-y-4">
            {latest.map((r, i) => {
              const author = userById(db, r.authorId)
              const seller = userById(db, r.sellerId)
              if (!author || !seller) return null
              return (
                <Reveal key={r.id} delay={i * 0.04}>
                  <article className="card p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={author.name} hue={author.hue} size={40} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{author.name}</p>
                        <p className="text-xs text-mute">
                          reviewed{' '}
                          <Link to={`/talent/${seller.id}`} className="text-white hover:text-lime">
                            {seller.name}
                          </Link>{' '}
                          · {timeAgo(r.createdAt)}
                        </p>
                      </div>
                      <Stars value={r.rating} />
                    </div>
                    <p className="mt-4 text-sm text-mute">{r.text}</p>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </section>

        <div className="space-y-10">
          <section>
            <h2 className="mb-5 text-xl font-medium">Most active members</h2>
            <ul className="card divide-y divide-line">
              {members.map(({ user, pop, avg, count }) => (
                <li key={user.id}>
                  <Link to={`/talent/${user.id}`} className="flex items-center gap-3 p-4 transition hover:bg-panel">
                    <Avatar name={user.name} hue={user.hue} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-mute">{pop} jobs done</p>
                    </div>
                    <RatingLine avg={avg} count={count} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-5 text-xl font-medium">Ready to swap</h2>
            <ul className="space-y-3">
              {swaps.map((s) => {
                const owner = userById(db, s.userId)
                if (!owner) return null
                return (
                  <li key={s.id}>
                    <Link
                      to={`/talent/${owner.id}`}
                      className="card flex items-center gap-3 p-4 transition hover:border-lime/50"
                    >
                      <ArrowLeftRight size={16} className="shrink-0 text-lime" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{s.title}</p>
                        <p className="truncate text-xs text-mute">
                          {owner.name} wants {s.exchangeWants}
                        </p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
