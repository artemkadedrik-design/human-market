import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, MessageSquare } from 'lucide-react'
import type { Order, User } from '../../types'
import { useStore } from '../../lib/store'
import { allowedActions, userById } from '../../lib/selectors'
import { ACTION_LABEL, money, STATUS_LABEL, STATUS_STYLE, timeAgo } from '../../lib/format'
import { useToast } from '../../hooks/useToast'
import { StarInput } from '../../components/Stars'

function ReviewForm({ order }: { order: Order }) {
  const { addReview } = useStore()
  const toast = useToast()
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  return (
    <form
      className="mt-4 space-y-3 rounded-xl border border-line bg-panel p-4"
      onSubmit={(e) => {
        e.preventDefault()
        const res = addReview({ orderId: order.id, rating, text })
        if (!res.ok) setError(res.error ?? 'Could not save the review.')
        else toast('Thanks for your review!')
      }}
    >
      <p className="text-sm font-medium">How was it? Leave a review</p>
      <StarInput value={rating} onChange={setRating} />
      <textarea aria-label="Review text" className="input min-h-[80px]" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell others about your experience" />
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <button type="submit" className="btn btn-primary !py-2">Submit review</button>
    </form>
  )
}

export default function OrdersTab({ me }: { me: User }) {
  const { db, setOrderStatus } = useStore()
  const toast = useToast()
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer')

  const orders = db.orders
    .filter((o) => (role === 'buyer' ? o.buyerId === me.id : o.sellerId === me.id))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <div>
      <div className="mb-6 inline-flex rounded-full border border-line bg-panel p-1" role="tablist" aria-label="Order role">
        {(
          [
            ['buyer', 'As client'],
            ['seller', 'As specialist'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={role === id}
            onClick={() => setRole(id)}
            className={`rounded-full px-5 py-2 text-sm transition ${role === id ? 'bg-lime text-ink' : 'text-mute hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="card px-6 py-16 text-center">
          <p className="text-lg font-medium">{role === 'buyer' ? 'You have not ordered anything yet' : 'No one has ordered from you yet'}</p>
          <p className="mt-1 text-sm text-mute">
            {role === 'buyer' ? 'Find a specialist and place your first order.' : 'Publish services to start receiving orders.'}
          </p>
          <Link to={role === 'buyer' ? '/explore' : '/dashboard/services'} className="btn btn-primary mt-6">
            {role === 'buyer' ? 'Explore talents' : 'Manage services'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const other = userById(db, role === 'buyer' ? o.sellerId : o.buyerId)
            const actions = allowedActions(o, me.id)
            const reviewed = db.reviews.some((r) => r.orderId === o.id)
            return (
              <article key={o.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-medium">{o.serviceTitle}</h3>
                    <p className="mt-1 text-sm text-mute">
                      {role === 'buyer' ? 'Specialist' : 'Client'}:{' '}
                      {other ? (
                        <Link to={`/talent/${other.id}`} className="text-white hover:text-lime">
                          {other.name}
                        </Link>
                      ) : (
                        'Former member'
                      )}{' '}
                      · {timeAgo(o.createdAt)}
                    </p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {o.type === 'exchange' ? (
                    <span className="chip !border-lime/40 !text-lime">
                      <ArrowLeftRight size={11} /> Skill exchange: {o.offeredSkill}
                    </span>
                  ) : (
                    <span className="chip !text-white">{money(o.price)}</span>
                  )}
                </div>

                {o.note && <p className="mt-3 rounded-xl bg-panel p-3 text-sm text-mute">{o.note}</p>}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {actions.map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`btn !py-2 ${status === 'cancelled' ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => {
                        if (status === 'cancelled' && !window.confirm('Cancel this order?')) return
                        const res = setOrderStatus(o.id, status)
                        toast(res.ok ? `Order ${STATUS_LABEL[status].toLowerCase()}` : res.error ?? 'Not allowed')
                      }}
                    >
                      {ACTION_LABEL[status]}
                    </button>
                  ))}
                  {other && (
                    <Link to={`/dashboard/messages?to=${other.id}`} className="btn btn-ghost !py-2">
                      <MessageSquare size={14} /> Message
                    </Link>
                  )}
                </div>

                {role === 'buyer' && o.status === 'completed' && !reviewed && <ReviewForm order={o} />}
                {role === 'buyer' && o.status === 'completed' && reviewed && (
                  <p className="mt-4 text-xs text-mute">You reviewed this order. Thank you!</p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
