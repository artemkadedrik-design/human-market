import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useStore } from '../lib/store'
import Avatar from './Avatar'

const LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/community', label: 'Community' },
]

export default function Navbar() {
  const { db, me, logout } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [pathname])

  const unread = me ? db.notifications.filter((n) => n.userId === me.id && !n.read).length : 0
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition ${isActive ? 'text-white' : 'text-mute hover:text-white'}`

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/80 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.2em]">
          <span className="h-2.5 w-2.5 rounded-full bg-lime shadow-glow" />
          HUMAN MARKET
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {me ? (
            <>
              <Link
                to="/dashboard/notifications"
                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-line text-mute transition hover:border-lime/60 hover:text-lime"
              >
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[11px] font-semibold text-ink">
                    {unread}
                  </span>
                )}
              </Link>
              <Link to="/dashboard" className="btn btn-ghost !py-1.5 !pl-1.5">
                <Avatar name={me.name} hue={me.hue} size={28} />
                {me.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full text-mute transition hover:text-white"
                aria-label="Log out"
                onClick={() => {
                  logout()
                  navigate('/')
                }}
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full border border-line md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line bg-panel md:hidden"
          >
            <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
              {LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className="rounded-lg px-2 py-3 text-base text-white">
                  {l.label}
                </NavLink>
              ))}
              {me ? (
                <>
                  <Link to="/dashboard" className="flex items-center gap-2 rounded-lg px-2 py-3 text-lime">
                    <LayoutDashboard size={18} /> Dashboard {unread > 0 && `(${unread})`}
                  </Link>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg px-2 py-3 text-left text-mute"
                    onClick={() => {
                      logout()
                      navigate('/')
                    }}
                  >
                    <LogOut size={18} /> Log out
                  </button>
                </>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn btn-ghost">
                    Log in
                  </Link>
                  <Link to="/signup" className="btn btn-primary">
                    Sign up
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
