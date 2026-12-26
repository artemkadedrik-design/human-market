import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeftRight, Heart, MapPin } from 'lucide-react'
import type { User } from '../types'
import { useStore } from '../lib/store'
import { popularityOf, ratingOf, servicesOf, startingPrice } from '../lib/selectors'
import { money } from '../lib/format'
import Avatar from './Avatar'
import { RatingLine } from './Stars'

export default function TalentCard({ user, index = 0 }: { user: User; index?: number }) {
  const { db, me, toggleFavorite } = useStore()
  const navigate = useNavigate()
  const { avg, count } = ratingOf(db, user.id)
  const from = startingPrice(db, user.id)
  const exchange = servicesOf(db, user.id).some((s) => s.exchangeOpen)
  const isFav = !!me && (db.favorites[me.id] ?? []).includes(user.id)
  const category = user.category
  const hired = popularityOf(db, user)

  const onFavorite = () => {
    if (!me) {
      navigate('/login', { state: { from: '/explore' } })
      return
    }
    toggleFavorite(user.id)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.04 }}
      whileHover={{ y: -6 }}
      className="group card relative overflow-hidden transition-colors hover:border-lime/50"
    >
      <div
        className="relative h-24"
        style={{
          background: `linear-gradient(120deg, hsl(${user.hue} 65% 30%), hsl(${(user.hue + 60) % 360} 55% 12%))`,
        }}
      >
        <div className="grid-bg absolute inset-0 opacity-60" />
        <span className="absolute left-4 top-4 rounded-full bg-black/40 px-2.5 py-1 text-[11px] capitalize backdrop-blur">
          {category}
        </span>
        <button
          type="button"
          onClick={onFavorite}
          aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={isFav}
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/40 backdrop-blur transition hover:scale-110"
        >
          <Heart size={16} className={isFav ? 'fill-lime text-lime' : 'text-white'} />
        </button>
      </div>
      <div className="px-5 pb-5">
        <Avatar name={user.name} hue={user.hue} size={56} className="-mt-8 border-4 border-card" />
        <h3 className="mt-3 text-lg font-medium">
          <Link
            to={`/talent/${user.id}`}
            className="after:absolute after:inset-0 after:content-[''] group-hover:text-lime"
          >
            {user.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-mute">{user.headline}</p>
        {user.location && (
          <p className="mt-2 flex items-center gap-1 text-xs text-mute">
            <MapPin size={12} /> {user.location}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {user.skills.slice(0, 3).map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <div className="space-y-1">
            <RatingLine avg={avg} count={count} />
            <p className="text-[11px] text-mute">{hired} jobs done</p>
          </div>
          <div className="text-right">
            {from !== null ? (
              <p className="text-sm">
                <span className="text-mute">from </span>
                <span className="font-semibold text-lime">{money(from)}</span>
              </p>
            ) : (
              <p className="text-xs text-mute">No services yet</p>
            )}
            {exchange && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-mute">
                <ArrowLeftRight size={11} /> open to exchange
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
