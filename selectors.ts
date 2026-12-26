import type { DB, Message, Order, OrderStatus, Review, Service, User } from '../types'

export const userById = (db: DB, id: string): User | undefined => db.users.find((u) => u.id === id)

export const servicesOf = (db: DB, userId: string): Service[] =>
  db.services.filter((s) => s.userId === userId)

export const reviewsFor = (db: DB, userId: string): Review[] =>
  db.reviews
    .filter((r) => r.sellerId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

/** Average rating is always calculated from the reviews, never stored. */
export function ratingOf(db: DB, userId: string): { avg: number; count: number } {
  const rs = db.reviews.filter((r) => r.sellerId === userId)
  const count = rs.length
  const avg = count ? rs.reduce((sum, r) => sum + r.rating, 0) / count : 0
  return { avg, count }
}

export function startingPrice(db: DB, userId: string): number | null {
  const prices = servicesOf(db, userId).map((s) => s.price)
  return prices.length ? Math.min(...prices) : null
}

export const popularityOf = (db: DB, user: User): number =>
  user.hired + db.orders.filter((o) => o.sellerId === user.id).length

export const categoryCount = (db: DB, categoryId: string): number =>
  db.users.filter((u) => u.category === categoryId).length

export function trendingSkills(db: DB, limit = 14): { skill: string; count: number }[] {
  const counts = new Map<string, number>()
  db.users.forEach((u) =>
    u.skills.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1 + popularityOf(db, u) / 40)),
  )
  const out: { skill: string; count: number }[] = []
  counts.forEach((count, skill) => out.push({ skill, count }))
  return out.sort((a, b) => b.count - a.count).slice(0, limit)
}

export function threadsFor(
  db: DB,
  meId: string,
): { other: User; last: Message; unread: number }[] {
  const map = new Map<string, Message[]>()
  db.messages.forEach((m) => {
    if (m.fromId !== meId && m.toId !== meId) return
    const otherId = m.fromId === meId ? m.toId : m.fromId
    const arr = map.get(otherId) ?? []
    arr.push(m)
    map.set(otherId, arr)
  })
  const out: { other: User; last: Message; unread: number }[] = []
  map.forEach((msgs, otherId) => {
    const other = userById(db, otherId)
    if (!other) return
    msgs.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    out.push({
      other,
      last: msgs[msgs.length - 1],
      unread: msgs.filter((m) => m.toId === meId && !m.read).length,
    })
  })
  return out.sort((a, b) => b.last.createdAt.localeCompare(a.last.createdAt))
}

/** Which statuses the given user may move this order into. */
export function allowedActions(o: Order, meId: string): OrderStatus[] {
  if (o.status === 'completed' || o.status === 'cancelled') return []
  if (meId === o.sellerId) {
    if (o.status === 'new') return ['accepted', 'cancelled']
    if (o.status === 'accepted') return ['in_progress', 'cancelled']
    return ['completed', 'cancelled']
  }
  if (meId === o.buyerId && (o.status === 'new' || o.status === 'accepted')) return ['cancelled']
  return []
}
