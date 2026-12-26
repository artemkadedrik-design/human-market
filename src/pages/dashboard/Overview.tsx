import { Link } from 'react-router-dom'
import type { User } from '../../types'
import { isCloud } from '../../lib/cloud'
import { useStore } from '../../lib/store'
import { ratingOf, servicesOf } from '../../lib/selectors'
import { timeAgo } from '../../lib/format'
import { RatingLine } from '../../components/Stars'

export default function Overview({ me }: { me: User }) {
  const { db, resetDemoData } = useStore()
  const { avg, count } = ratingOf(db, me.id)
  const active = (s: string) => s === 'new' || s === 'accepted' || s === 'in_progress'
  const asClient = db.orders.filter((o) => o.buyerId === me.id && active(o.status)).length
  const incoming = db.orders.filter((o) => o.sellerId === me.id && active(o.status)).length
  const favs = (db.favorites[me.id] ?? []).length
  const recent = db.activity.filter((a) => a.userId === me.id).slice(0, 5)
  const services = servicesOf(db, me.id).length

  const stats: [string, number, string][] = [
    ['Active orders as client', asClient, '/dashboard/orders'],
    ['Incoming orders', incoming, '/dashboard/orders'],
    ['My services', services, '/dashboard/services'],
    ['Favourites', favs, '/dashboard/favorites'],
  ]

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, to]) => (
          <Link key={label} to={to} className="card p-5 transition hover:border-lime/50">
            <p className="text-4xl font-semibold text-lime">{value}</p>
            <p className="mt-2 text-xs uppercase tracking-widest text-mute">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-medium">Your reputation</h2>
          <div className="mt-4">
            <RatingLine avg={avg} count={count} />
          </div>
          <p className="mt-3 text-sm text-mute">Your average rating is calculated automatically from client reviews.</p>
          {services === 0 && (
            <Link to="/dashboard/services" className="btn btn-primary mt-5">
              Publish your first service
            </Link>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Recent activity</h2>
            <Link to="/dashboard/activity" className="text-xs text-mute hover:text-lime">
              See all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {recent.length ? (
              recent.map((a) => (
                <li key={a.id} className="flex justify-between gap-4 text-sm">
                  <span>{a.text}</span>
                  <span className="shrink-0 text-xs text-mute">{timeAgo(a.createdAt)}</span>
                </li>
              ))
            ) : (
              <li className="text-sm text-mute">Nothing yet.</li>
            )}
          </ul>
        </div>
      </div>

      {!isCloud && (
      <div className="rounded-2xl border border-dashed border-line p-5 text-xs text-mute">
        Demo version: everything is stored in this browser only.{' '}
        <button
          type="button"
          className="text-white underline hover:text-lime"
          onClick={() => {
            if (window.confirm('Reset all demo data and log out? Your changes will be lost.')) resetDemoData()
          }}
        >
          Reset demo data
        </button>
      </div>
      )}
    </div>
  )
}
