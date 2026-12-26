import { Link, Navigate, useParams } from 'react-router-dom'
import { Bell, Heart, History, LayoutDashboard, MessageSquare, Package, Sparkles, User as UserIcon } from 'lucide-react'
import type { ComponentType } from 'react'
import type { User } from '../types'
import { useStore } from '../lib/store'
import { threadsFor } from '../lib/selectors'
import Avatar from '../components/Avatar'
import Overview from './dashboard/Overview'
import ProfileTab from './dashboard/ProfileTab'
import ServicesTab from './dashboard/ServicesTab'
import OrdersTab from './dashboard/OrdersTab'
import FavoritesTab from './dashboard/FavoritesTab'
import MessagesTab from './dashboard/MessagesTab'
import NotificationsTab from './dashboard/NotificationsTab'
import ActivityTab from './dashboard/ActivityTab'

const TABS: { id: string; label: string; icon: typeof Bell; component: ComponentType<{ me: User }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, component: Overview },
  { id: 'profile', label: 'Profile & skills', icon: UserIcon, component: ProfileTab },
  { id: 'services', label: 'My services', icon: Sparkles, component: ServicesTab },
  { id: 'orders', label: 'Orders', icon: Package, component: OrdersTab },
  { id: 'favorites', label: 'Favourites', icon: Heart, component: FavoritesTab },
  { id: 'messages', label: 'Messages', icon: MessageSquare, component: MessagesTab },
  { id: 'notifications', label: 'Notifications', icon: Bell, component: NotificationsTab },
  { id: 'activity', label: 'Activity', icon: History, component: ActivityTab },
]

export default function Dashboard() {
  const { tab = 'overview' } = useParams()
  const { db, me } = useStore()
  if (!me) return null

  const active = TABS.find((t) => t.id === tab)
  if (!active) return <Navigate to="/dashboard" replace />
  const Active = active.component

  const unreadNotes = db.notifications.filter((n) => n.userId === me.id && !n.read).length
  const unreadMsgs = threadsFor(db, me.id).reduce((sum, t) => sum + t.unread, 0)
  const badge = (id: string) => (id === 'notifications' ? unreadNotes : id === 'messages' ? unreadMsgs : 0)

  return (
    <div className="container-x py-10">
      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card mb-4 flex items-center gap-3 p-4">
            <Avatar name={me.name} hue={me.hue} size={44} />
            <div className="min-w-0">
              <p className="truncate font-medium">{me.name}</p>
              <Link to={`/talent/${me.id}`} className="text-xs text-mute hover:text-lime">
                View public profile
              </Link>
            </div>
          </div>
          <nav aria-label="Dashboard" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {TABS.map((t) => {
              const n = badge(t.id)
              const isActive = t.id === active.id
              return (
                <Link
                  key={t.id}
                  to={t.id === 'overview' ? '/dashboard' : `/dashboard/${t.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex shrink-0 items-center gap-3 rounded-xl border px-4 py-2.5 text-sm transition ${
                    isActive
                      ? 'border-lime/50 bg-lime/10 text-lime'
                      : 'border-transparent text-mute hover:bg-card hover:text-white'
                  }`}
                >
                  <t.icon size={17} />
                  <span className="flex-1 whitespace-nowrap">{t.label}</span>
                  {n > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[11px] font-semibold text-ink">
                      {n}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </aside>

        <section className="min-w-0">
          <h1 className="mb-6 text-3xl font-semibold sm:text-4xl">{active.label}</h1>
          <Active me={me} />
        </section>
      </div>
    </div>
  )
}
