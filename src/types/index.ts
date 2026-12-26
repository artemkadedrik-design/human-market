export type OrderStatus = 'new' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
export type OrderType = 'paid' | 'exchange'

export interface Category {
  id: string
  name: string
  icon: string
  blurb: string
}

export interface PortfolioItem {
  id: string
  title: string
  description: string
}

export interface User {
  id: string
  name: string
  email: string
  /** Demo only: stored in localStorage. Replace with Supabase Auth in production. */
  password?: string
  headline: string
  bio: string
  location: string
  category: string
  /** Public contact (Telegram, email…) shown on the profile. */
  contact?: string
  skills: string[]
  hue: number
  joined: string
  /** Historical number of completed jobs, used for the "popularity" sort. */
  hired: number
  portfolio: PortfolioItem[]
  /** True for built-in demo profiles that cannot be logged into. */
  seed?: boolean
}

export interface Service {
  id: string
  userId: string
  title: string
  description: string
  category: string
  price: number
  deliveryDays: number
  exchangeOpen: boolean
  exchangeWants: string
  createdAt: string
}

export interface Order {
  id: string
  serviceId: string
  serviceTitle: string
  buyerId: string
  sellerId: string
  type: OrderType
  status: OrderStatus
  price: number
  note: string
  offeredSkill: string
  createdAt: string
  updatedAt: string
}

export interface Message {
  id: string
  fromId: string
  toId: string
  text: string
  createdAt: string
  read: boolean
}

export interface Review {
  id: string
  orderId?: string
  sellerId: string
  authorId: string
  rating: number
  text: string
  createdAt: string
}

export interface Notification {
  id: string
  userId: string
  text: string
  link?: string
  read: boolean
  createdAt: string
}

export interface ActivityItem {
  id: string
  userId: string
  text: string
  createdAt: string
}

export interface DB {
  version: number
  sessionUserId: string | null
  users: User[]
  services: Service[]
  orders: Order[]
  messages: Message[]
  reviews: Review[]
  notifications: Notification[]
  activity: ActivityItem[]
  /** userId -> list of favourite specialist ids */
  favorites: Record<string, string[]>
}
