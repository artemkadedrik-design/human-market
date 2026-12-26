import type { User } from '../../types'
import { useStore } from '../../lib/store'
import { timeAgo } from '../../lib/format'

export default function ActivityTab({ me }: { me: User }) {
  const { db } = useStore()
  const items = db.activity
    .filter((a) => a.userId === me.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  if (!items.length) {
    return <div className="card px-6 py-16 text-center text-sm text-mute">Your actions will appear here.</div>
  }

  return (
    <ol className="card divide-y divide-line">
      {items.map((a) => (
        <li key={a.id} className="flex items-center justify-between gap-4 p-4 text-sm">
          <span>{a.text}</span>
          <span className="shrink-0 text-xs text-mute">{timeAgo(a.createdAt)}</span>
        </li>
      ))}
    </ol>
  )
}
