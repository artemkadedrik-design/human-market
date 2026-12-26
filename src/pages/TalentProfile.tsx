import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeftRight, Clock, Heart, MapPin, MessageSquare } from 'lucide-react'
import type { Service } from '../types'
import { CATEGORIES } from '../data/seed'
import { isCloud } from '../lib/cloud'
import { useStore } from '../lib/store'
import { popularityOf, ratingOf, reviewsFor, servicesOf, userById } from '../lib/selectors'
import { money, timeAgo } from '../lib/format'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import OrderForm from '../components/OrderForm'
import Reveal from '../components/Reveal'
import { RatingLine, Stars } from '../components/Stars'
import NotFound from './NotFound'

export default function TalentProfile() {
  const { id = '' } = useParams()
  const { db, me, toggleFavorite } = useStore()
  const navigate = useNavigate()
  const [order, setOrder] = useState<{ service: Service; exchange: boolean } | null>(null)

  const user = userById(db, id)
  if (!user) return <NotFound message="This specialist could not be found." />

  const { avg, count } = ratingOf(db, user.id)
  const services = servicesOf(db, user.id)
  const reviews = reviewsFor(db, user.id)
  const isMe = me?.id === user.id
  const isFav = !!me && (db.favorites[me.id] ?? []).includes(user.id)
  const categoryName = CATEGORIES.find((c) => c.id === user.category)?.name ?? user.category

  const requireLogin = () => navigate('/login', { state: { from: `/talent/${user.id}` } })

  return (
    <div className="container-x py-14">
      <Reveal>
        <div className="card relative overflow-hidden">
          <div
            className="h-36 sm:h-44"
            style={{ background: `linear-gradient(120deg, hsl(${user.hue} 65% 32%), hsl(${(user.hue + 60) % 360} 55% 10%))` }}
          >
            <div className="grid-bg h-full w-full opacity-60" />
          </div>
          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-14 flex flex-wrap items-end justify-between gap-6">
              <Avatar name={user.name} hue={user.hue} size={112} className="border-4 border-card" />
              <div className="flex flex-wrap gap-2">
                {isMe ? (
                  <Link to="/dashboard/profile" className="btn btn-ghost">
                    Edit profile
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      aria-pressed={isFav}
                      onClick={() => (me ? toggleFavorite(user.id) : requireLogin())}
                    >
                      <Heart size={16} className={isFav ? 'fill-lime text-lime' : ''} />
                      {isFav ? 'Saved' : 'Save'}
                    </button>
                    {!isCloud && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => (me ? navigate(`/dashboard/messages?to=${user.id}`) : requireLogin())}
                      >
                        <MessageSquare size={16} /> Message
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            <h1 className="mt-5 text-3xl font-semibold sm:text-5xl">{user.name}</h1>
            <p className="mt-2 max-w-2xl text-lg text-mute">{user.headline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-mute">
              <RatingLine avg={avg} count={count} />
              <span>{popularityOf(db, user)} jobs done</span>
              <span className="capitalize">{categoryName}</span>
              {user.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={14} /> {user.location}
                </span>
              )}
            </div>
            {user.contact && <p className="mt-3 break-words text-sm text-lime">Contact: {user.contact}</p>}
          </div>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-xl font-medium">About</h2>
            <p className="text-mute">{user.bio || 'This member has not written a bio yet.'}</p>
            {user.skills.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {user.skills.map((s) => (
                  <span key={s} className="chip !text-white">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-xl font-medium">Services</h2>
            {services.length ? (
              <div className="space-y-4">
                {services.map((s) => (
                  <article key={s.id} className="card p-5 transition hover:border-lime/40">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium">{s.title}</h3>
                        <p className="mt-1 text-sm text-mute">{s.description}</p>
                        <p className="mt-3 inline-flex items-center gap-1 text-xs text-mute">
                          <Clock size={12} /> {s.deliveryDays} day{s.deliveryDays === 1 ? '' : 's'}
                        </p>
                      </div>
                      <p className="text-2xl font-semibold text-lime">{money(s.price)}</p>
                    </div>
                    {!isMe && !isCloud && (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                        <button
                          type="button"
                          className="btn btn-primary !py-2"
                          onClick={() => (me ? setOrder({ service: s, exchange: false }) : requireLogin())}
                        >
                          Order
                        </button>
                        {s.exchangeOpen && (
                          <button
                            type="button"
                            className="btn btn-ghost !py-2"
                            onClick={() => (me ? setOrder({ service: s, exchange: true }) : requireLogin())}
                          >
                            <ArrowLeftRight size={14} /> Propose exchange
                          </button>
                        )}
                        {s.exchangeOpen && s.exchangeWants && (
                          <span className="self-center text-xs text-mute">Interested in: {s.exchangeWants}</span>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-mute">No services published yet.</p>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-xl font-medium">Reviews</h2>
            {reviews.length ? (
              <>
                <div className="mb-5 flex items-center gap-4">
                  <p className="text-5xl font-semibold text-lime">{avg.toFixed(1)}</p>
                  <div>
                    <Stars value={avg} size={18} />
                    <p className="mt-1 text-xs text-mute">
                      Average of {count} review{count === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {reviews.map((r) => {
                    const author = userById(db, r.authorId)
                    return (
                      <article key={r.id} className="card p-5">
                        <div className="flex items-center gap-3">
                          {author && <Avatar name={author.name} hue={author.hue} size={36} />}
                          <div className="flex-1">
                            <p className="text-sm font-medium">{author?.name ?? 'Former member'}</p>
                            <p className="text-xs text-mute">{timeAgo(r.createdAt)}</p>
                          </div>
                          <Stars value={r.rating} />
                        </div>
                        {r.text && <p className="mt-3 text-sm text-mute">{r.text}</p>}
                      </article>
                    )
                  })}
                </div>
              </>
            ) : (
              <p className="text-sm text-mute">No reviews yet.</p>
            )}
          </section>
        </div>

        <aside>
          <section className="lg:sticky lg:top-24">
            <h2 className="mb-4 text-xl font-medium">Portfolio</h2>
            {user.portfolio.length ? (
              <div className="space-y-3">
                {user.portfolio.map((p) => (
                  <div key={p.id} className="card overflow-hidden">
                    <div
                      className="h-24"
                      style={{ background: `linear-gradient(135deg, hsl(${(user.hue + p.title.length * 7) % 360} 60% 28%), hsl(${user.hue} 50% 10%))` }}
                    />
                    <div className="p-4">
                      <p className="font-medium">{p.title}</p>
                      <p className="mt-1 text-sm text-mute">{p.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-mute">No portfolio items yet.</p>
            )}
          </section>
        </aside>
      </div>

      <Modal
        open={!!order}
        onClose={() => setOrder(null)}
        title={order?.exchange ? 'Propose a skill exchange' : 'Place an order'}
      >
        {order && (
          <OrderForm
            service={order.service}
            initialType={order.exchange ? 'exchange' : 'paid'}
            onClose={() => setOrder(null)}
          />
        )}
      </Modal>
    </div>
  )
}
