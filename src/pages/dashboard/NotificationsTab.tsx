import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import type { User } from '../../types'
import { useStore } from '../../lib/store'
import { timeAgo } from '../../lib/format'

export default function NotificationsTab({ me }: { me: User }) {
  const { db, markNotificationsRead } = useStore()
  const items = db.notifications
    .filter((n) => n.userId === me.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = items.filter((n) => !n.read).length

  if (!items.length) {
    return (
      <div className="card grid place-items-center px-6 py-16 text-center">
        <Bell className="text-mute" />
        <p className="mt-3 text-sm text-mute">You are all caught up.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-mute">{unread} unread</p>
        {unread > 0 && (
          <button type="button" className="btn btn-ghost !py-2" onClick={markNotificationsRead}>
            Mark all as read
          </button>
        )}
      </div>
      <ul className="card divide-y divide-line overflow-hidden">
        {items.map((n) => {
          const body = (
            <div className="flex items-start gap-3 p-4">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-line' : 'bg-lime'}`} />
              <div className="flex-1">
                <p className={`text-sm ${n.read ? 'text-mute' : 'text-white'}`}>{n.text}</p>
                <p className="mt-1 text-xs text-mute">{timeAgo(n.createdAt)}</p>
              </div>
            </div>
          )
          return (
            <li key={n.id}>
              {n.link ? (
                <Link to={n.link} className="block transition hover:bg-panel">
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
