import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type {
  DB,
  Notification,
  OrderStatus,
  OrderType,
  PortfolioItem,
  Service,
  User,
} from '../types'
import { buildSeed, DEMO_USER_ID } from '../data/seed'
import { localAdapter, DB_VERSION } from './storage'
import * as cloud from './cloud'
import { allowedActions } from './selectors'
import { STATUS_LABEL } from './format'

export interface Res {
  ok: boolean
  error?: string
  id?: string
}

export type ServiceInput = Omit<Service, 'id' | 'userId' | 'createdAt'>
export type ProfilePatch = Partial<Pick<User, 'name' | 'headline' | 'bio' | 'location' | 'category' | 'contact'>>

interface Store {
  db: DB
  me: User | null
  cloudError: string
  loading: boolean
  register(input: { name: string; email: string; password: string; category: string }): Res | Promise<Res>
  login(email: string, password: string): Res | Promise<Res>
  loginDemo(): void
  logout(): void
  resetDemoData(): void
  updateProfile(patch: ProfilePatch): void
  addSkill(skill: string): void
  removeSkill(skill: string): void
  addPortfolio(item: Omit<PortfolioItem, 'id'>): void
  removePortfolio(id: string): void
  createService(input: ServiceInput): Res
  updateService(id: string, patch: Partial<ServiceInput>): Res
  deleteService(id: string): void
  placeOrder(input: { serviceId: string; type: OrderType; note: string; offeredSkill: string }): Res
  setOrderStatus(orderId: string, status: OrderStatus): Res
  toggleFavorite(userId: string): void
  sendMessage(toId: string, text: string): Res
  markThreadRead(otherId: string): void
  addReview(input: { orderId: string; rating: number; text: string }): Res
  markNotificationsRead(): void
}

const StoreContext = createContext<Store | null>(null)

const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`
const nowIso = () => new Date().toISOString()

function note(d: DB, userId: string, text: string, link?: string): DB {
  const n: Notification = { id: uid('n'), userId, text, link, read: false, createdAt: nowIso() }
  return { ...d, notifications: [n, ...d.notifications] }
}

function act(d: DB, userId: string, text: string): DB {
  return {
    ...d,
    activity: [{ id: uid('a'), userId, text, createdAt: nowIso() }, ...d.activity],
  }
}

const emptyDb = (): DB => ({
  version: DB_VERSION, sessionUserId: null, users: [], services: [], orders: [], messages: [],
  reviews: [], notifications: [], activity: [], favorites: {},
})

/** Заменяет локальные анкеты на анкеты из общей базы. */
function withProfiles(d: DB, rows: cloud.ProfileRow[], me: { id: string; email: string } | null): DB {
  return {
    ...d,
    sessionUserId: me?.id ?? null,
    users: rows.map((r) => cloud.toUser(r, r.id === me?.id ? me.email : '')),
    services: rows.flatMap((r) => (r.services ?? []).map((s) => ({ ...s, userId: r.id }))),
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => {
    if (!cloud.isCloud) return localAdapter.load() ?? buildSeed()
    const saved = localAdapter.load()
    return saved ? { ...saved, sessionUserId: null, users: [], services: [] } : emptyDb()
  })
  const [cloudError, setCloudError] = useState('')
  const [loading, setLoading] = useState(cloud.isCloud)
  /** Анкета в том виде, в каком она сейчас лежит в базе. */
  const synced = useRef('')

  async function loadCloud() {
    const session = await cloud.currentSession()
    const own = session ? await cloud.ensureProfile(session) : null
    const rows = await cloud.fetchProfiles()
    const all = own && !rows.some((r) => r.id === own.id) ? [own, ...rows] : rows
    const me = session ? { id: session.user.id, email: session.user.email } : null
    const next = withProfiles(emptyDb(), all, me)
    const mine = next.users.find((u) => u.id === me?.id)
    synced.current = mine ? JSON.stringify(cloud.toRow(mine, next.services)) : ''
    setDb((prev) => withProfiles(prev, all, me))
    setCloudError('')
  }

  useEffect(() => {
    if (cloud.isCloud) loadCloud()
      .catch((e: Error) => setCloudError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    localAdapter.save(db)
  }, [db])

  const me = db.sessionUserId ? db.users.find((u) => u.id === db.sessionUserId) ?? null : null
  const nameOf = (id: string) => db.users.find((u) => u.id === id)?.name ?? 'Someone'

  // Любое изменение своей анкеты или услуг отправляется в общую базу.
  const myRow = cloud.isCloud && me ? JSON.stringify(cloud.toRow(me, db.services)) : ''
  useEffect(() => {
    if (!myRow || !synced.current || myRow === synced.current) return
    const t = setTimeout(() => {
      cloud
        .saveProfile(JSON.parse(myRow) as cloud.ProfileRow)
        .then(() => {
          synced.current = myRow
          setCloudError('')
        })
        .catch((e: Error) => setCloudError(`Not saved: ${e.message}`))
    }, 400)
    return () => clearTimeout(t)
  }, [myRow])

  const store: Store = {
    db,
    me,
    cloudError,
    loading,

    register({ name, email, password, category }) {
      const n = name.trim()
      const e = email.trim().toLowerCase()
      if (n.length < 2) return { ok: false, error: 'Please enter your name.' }
      if (!/^\S+@\S+\.\S+$/.test(e)) return { ok: false, error: 'Please enter a valid email address.' }
      if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }
      if (cloud.isCloud)
        return cloud
          .signUp(e, password, n, category)
          .then(loadCloud)
          .then((): Res => ({ ok: true }))
          .catch((err: Error): Res => ({ ok: false, error: err.message }))
      if (db.users.some((u) => u.email.toLowerCase() === e))
        return { ok: false, error: 'An account with this email already exists.' }
      const user: User = {
        id: uid('u'),
        name: n,
        email: e,
        password,
        headline: 'New on Human Market',
        bio: '',
        location: '',
        category,
        skills: [],
        hue: Math.floor(Math.random() * 360),
        joined: nowIso(),
        hired: 0,
        portfolio: [],
      }
      setDb((prev) => {
        let d: DB = { ...prev, users: [...prev.users, user], sessionUserId: user.id }
        d = note(d, user.id, 'Welcome to Human Market! Complete your profile and add your first service.', '/dashboard/profile')
        return act(d, user.id, 'Joined Human Market')
      })
      return { ok: true, id: user.id }
    },

    login(email, password) {
      const e = email.trim().toLowerCase()
      if (cloud.isCloud)
        return cloud
          .signIn(e, password)
          .then(loadCloud)
          .then((): Res => ({ ok: true }))
          .catch((err: Error): Res => ({ ok: false, error: err.message }))
      const user = db.users.find((u) => !u.seed && u.email.toLowerCase() === e && u.password === password)
      if (!user) return { ok: false, error: 'Wrong email or password.' }
      setDb((prev) => act({ ...prev, sessionUserId: user.id }, user.id, 'Logged in'))
      return { ok: true, id: user.id }
    },

    loginDemo() {
      setDb((prev) =>
        prev.users.some((u) => u.id === DEMO_USER_ID)
          ? act({ ...prev, sessionUserId: DEMO_USER_ID }, DEMO_USER_ID, 'Logged in')
          : prev,
      )
    },

    logout() {
      if (cloud.isCloud) {
        cloud.signOut()
        synced.current = ''
      }
      setDb((prev) => ({ ...prev, sessionUserId: null }))
    },

    resetDemoData() {
      localAdapter.clear()
      setDb(buildSeed())
    },

    updateProfile(patch) {
      if (!me) return
      setDb((prev) => {
        const d = { ...prev, users: prev.users.map((u) => (u.id === me.id ? { ...u, ...patch } : u)) }
        return act(d, me.id, 'Updated profile')
      })
    },

    addSkill(skill) {
      const s = skill.trim()
      if (!me || !s || me.skills.some((x) => x.toLowerCase() === s.toLowerCase())) return
      setDb((prev) =>
        act(
          { ...prev, users: prev.users.map((u) => (u.id === me.id ? { ...u, skills: [...u.skills, s] } : u)) },
          me.id,
          `Added skill "${s}"`,
        ),
      )
    },

    removeSkill(skill) {
      if (!me) return
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === me.id ? { ...u, skills: u.skills.filter((x) => x !== skill) } : u)),
      }))
    },

    addPortfolio(item) {
      if (!me) return
      const entry: PortfolioItem = { id: uid('p'), title: item.title.trim(), description: item.description.trim() }
      if (!entry.title) return
      setDb((prev) =>
        act(
          { ...prev, users: prev.users.map((u) => (u.id === me.id ? { ...u, portfolio: [...u.portfolio, entry] } : u)) },
          me.id,
          `Added portfolio item "${entry.title}"`,
        ),
      )
    },

    removePortfolio(id) {
      if (!me) return
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === me.id ? { ...u, portfolio: u.portfolio.filter((p) => p.id !== id) } : u,
        ),
      }))
    },

    createService(input) {
      if (!me) return { ok: false, error: 'Please log in.' }
      const service: Service = { ...input, id: uid('s'), userId: me.id, createdAt: nowIso() }
      setDb((prev) => act({ ...prev, services: [service, ...prev.services] }, me.id, `Created service "${service.title}"`))
      return { ok: true, id: service.id }
    },

    updateService(id, patch) {
      if (!me) return { ok: false, error: 'Please log in.' }
      const existing = db.services.find((s) => s.id === id)
      if (!existing || existing.userId !== me.id) return { ok: false, error: 'Service not found.' }
      setDb((prev) =>
        act(
          { ...prev, services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)) },
          me.id,
          `Edited service "${patch.title ?? existing.title}"`,
        ),
      )
      return { ok: true, id }
    },

    deleteService(id) {
      if (!me) return
      const existing = db.services.find((s) => s.id === id)
      if (!existing || existing.userId !== me.id) return
      setDb((prev) =>
        act({ ...prev, services: prev.services.filter((s) => s.id !== id) }, me.id, `Deleted service "${existing.title}"`),
      )
    },

    placeOrder({ serviceId, type, note: text, offeredSkill }) {
      if (!me) return { ok: false, error: 'Please log in to place an order.' }
      const service = db.services.find((s) => s.id === serviceId)
      if (!service) return { ok: false, error: 'This service is no longer available.' }
      if (service.userId === me.id) return { ok: false, error: 'You cannot order your own service.' }
      if (type === 'exchange' && !service.exchangeOpen)
        return { ok: false, error: 'This specialist does not accept skill exchanges for this service.' }
      if (type === 'exchange' && !offeredSkill.trim())
        return { ok: false, error: 'Tell the specialist which skill you offer in return.' }
      const id = uid('o')
      const ts = nowIso()
      setDb((prev) => {
        let d: DB = {
          ...prev,
          orders: [
            {
              id,
              serviceId,
              serviceTitle: service.title,
              buyerId: me.id,
              sellerId: service.userId,
              type,
              status: 'new',
              price: type === 'paid' ? service.price : 0,
              note: text.trim(),
              offeredSkill: type === 'exchange' ? offeredSkill.trim() : '',
              createdAt: ts,
              updatedAt: ts,
            },
            ...prev.orders,
          ],
        }
        d = note(
          d,
          service.userId,
          `${me.name} ${type === 'exchange' ? 'proposed a skill exchange for' : 'ordered'} "${service.title}".`,
          '/dashboard/orders',
        )
        return act(d, me.id, `${type === 'exchange' ? 'Proposed an exchange for' : 'Ordered'} "${service.title}"`)
      })
      return { ok: true, id }
    },

    setOrderStatus(orderId, status) {
      if (!me) return { ok: false, error: 'Please log in.' }
      const order = db.orders.find((o) => o.id === orderId)
      if (!order) return { ok: false, error: 'Order not found.' }
      if (!allowedActions(order, me.id).includes(status)) return { ok: false, error: 'This change is not allowed.' }
      const otherId = me.id === order.sellerId ? order.buyerId : order.sellerId
      setDb((prev) => {
        let d: DB = {
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status, updatedAt: nowIso() } : o)),
          users:
            status === 'completed'
              ? prev.users.map((u) => (u.id === order.sellerId ? { ...u, hired: u.hired + 1 } : u))
              : prev.users,
        }
        d = note(d, otherId, `${me.name} changed "${order.serviceTitle}" to ${STATUS_LABEL[status]}.`, '/dashboard/orders')
        return act(d, me.id, `Set "${order.serviceTitle}" to ${STATUS_LABEL[status]}`)
      })
      return { ok: true }
    },

    toggleFavorite(userId) {
      if (!me) return
      setDb((prev) => {
        const current = prev.favorites[me.id] ?? []
        const has = current.includes(userId)
        const next = has ? current.filter((x) => x !== userId) : [...current, userId]
        const d = { ...prev, favorites: { ...prev.favorites, [me.id]: next } }
        const name = prev.users.find((u) => u.id === userId)?.name ?? 'a specialist'
        return act(d, me.id, has ? `Removed ${name} from favourites` : `Added ${name} to favourites`)
      })
    },

    sendMessage(toId, text) {
      const t = text.trim()
      if (!me) return { ok: false, error: 'Please log in.' }
      if (!t) return { ok: false, error: 'Write a message first.' }
      if (toId === me.id) return { ok: false, error: 'You cannot message yourself.' }
      setDb((prev) => {
        const d: DB = {
          ...prev,
          messages: [...prev.messages, { id: uid('m'), fromId: me.id, toId, text: t, createdAt: nowIso(), read: false }],
        }
        return note(d, toId, `New message from ${me.name}.`, `/dashboard/messages?to=${me.id}`)
      })
      return { ok: true }
    },

    markThreadRead(otherId) {
      if (!me) return
      setDb((prev) => {
        if (!prev.messages.some((m) => m.fromId === otherId && m.toId === me.id && !m.read)) return prev
        return {
          ...prev,
          messages: prev.messages.map((m) => (m.fromId === otherId && m.toId === me.id ? { ...m, read: true } : m)),
        }
      })
    },

    addReview({ orderId, rating, text }) {
      if (!me) return { ok: false, error: 'Please log in.' }
      const order = db.orders.find((o) => o.id === orderId)
      if (!order || order.buyerId !== me.id) return { ok: false, error: 'Order not found.' }
      if (order.status !== 'completed') return { ok: false, error: 'You can review an order once it is completed.' }
      if (db.reviews.some((r) => r.orderId === orderId)) return { ok: false, error: 'You already reviewed this order.' }
      const stars = Math.min(5, Math.max(1, Math.round(rating)))
      setDb((prev) => {
        let d: DB = {
          ...prev,
          reviews: [
            { id: uid('r'), orderId, sellerId: order.sellerId, authorId: me.id, rating: stars, text: text.trim(), createdAt: nowIso() },
            ...prev.reviews,
          ],
        }
        d = note(d, order.sellerId, `${me.name} left you a ${stars}-star review.`, `/talent/${order.sellerId}`)
        return act(d, me.id, `Reviewed ${nameOf(order.sellerId)} (${stars}/5)`)
      })
      return { ok: true }
    },

    markNotificationsRead() {
      if (!me) return
      setDb((prev) => {
        if (!prev.notifications.some((n) => n.userId === me.id && !n.read)) return prev
        return {
          ...prev,
          notifications: prev.notifications.map((n) => (n.userId === me.id ? { ...n, read: true } : n)),
        }
      })
    },
  }

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
