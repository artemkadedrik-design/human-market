// Общая база анкет в Supabase (через обычный fetch, без дополнительных пакетов).
// Включается, когда заданы VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY.
import type { PortfolioItem, Service, User } from '../types'
import { supabaseConfig, isSupabaseConfigured } from './supabase'

export const isCloud = isSupabaseConfigured
const base = (supabaseConfig.url ?? '').replace(/\/+$/, '')
const key = supabaseConfig.anonKey ?? ''
const SESSION = 'human-market:session'

interface Session {
  access_token: string
  refresh_token: string
  expires_at: number
  user: { id: string; email: string; user_metadata?: { name?: string; category?: string } }
}

export interface ProfileRow {
  id: string
  name: string
  headline: string
  bio: string
  location: string
  category: string
  contact: string
  skills: string[]
  portfolio: PortfolioItem[]
  services: Service[]
  hue: number
  created_at?: string
}

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION) ?? 'null') as Session | null
  } catch {
    return null
  }
}

function writeSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION, JSON.stringify(s))
    else localStorage.removeItem(SESSION)
  } catch {
    /* private mode */
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    apikey: key,
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(base + path, { ...init, headers })
  const text = await res.text()
  const body = text ? JSON.parse(text) : null
  if (!res.ok) throw new Error(body?.msg ?? body?.error_description ?? body?.message ?? `Error ${res.status}`)
  return body as T
}

function keep(s: Session & { expires_in?: number }): Session {
  const session = { ...s, expires_at: s.expires_at ?? Math.floor(Date.now() / 1000) + (s.expires_in ?? 3600) }
  writeSession(session)
  return session
}

/** Действующая сессия (токен при необходимости обновляется) или null. */
export async function currentSession(): Promise<Session | null> {
  const s = readSession()
  if (!s) return null
  if (s.expires_at - 60 > Date.now() / 1000) return s
  try {
    return keep(
      await request<Session>('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: s.refresh_token }),
      }),
    )
  } catch {
    writeSession(null)
    return null
  }
}

export async function signUp(email: string, password: string, name: string, category: string) {
  const res = await request<Partial<Session>>('/auth/v1/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, data: { name, category } }),
  })
  if (!res.access_token) throw new Error('Check your email to confirm the account, then log in.')
  return keep(res as Session)
}

export async function signIn(email: string, password: string) {
  return keep(
    await request<Session>('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  )
}

export function signOut() {
  writeSession(null)
}

export function fetchProfiles(): Promise<ProfileRow[]> {
  // Supabase отдаёт не больше 1000 строк за запрос: для старта этого достаточно.
  return request<ProfileRow[]>('/rest/v1/profiles?select=*&order=created_at.desc')
}

export async function saveProfile(row: ProfileRow): Promise<void> {
  const s = await currentSession()
  if (!s) throw new Error('Your session has expired. Log in again.')
  const { created_at: _ignored, ...data } = row
  await request(
    '/rest/v1/profiles?on_conflict=id',
    { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(data) },
    s.access_token,
  )
}

/** Возвращает анкету вошедшего человека, создавая её при первом входе. */
export async function ensureProfile(s: Session): Promise<ProfileRow> {
  const found = await request<ProfileRow[]>(`/rest/v1/profiles?select=*&id=eq.${s.user.id}`)
  if (found[0]) return found[0]
  const row: ProfileRow = {
    id: s.user.id,
    name: s.user.user_metadata?.name ?? 'New member',
    headline: 'New on Human Market',
    bio: '',
    location: '',
    category: s.user.user_metadata?.category ?? 'development',
    contact: '',
    skills: [],
    portfolio: [],
    services: [],
    hue: Math.floor(Math.random() * 360),
  }
  await saveProfile(row)
  return row
}

export function toUser(r: ProfileRow, email = ''): User {
  return {
    id: r.id,
    name: r.name,
    email,
    headline: r.headline,
    bio: r.bio,
    location: r.location,
    category: r.category,
    contact: r.contact,
    skills: r.skills ?? [],
    portfolio: r.portfolio ?? [],
    hue: r.hue,
    joined: r.created_at ?? new Date().toISOString(),
    hired: 0,
  }
}

export function toRow(u: User, services: Service[]): ProfileRow {
  return {
    id: u.id,
    name: u.name,
    headline: u.headline,
    bio: u.bio,
    location: u.location,
    category: u.category,
    contact: u.contact ?? '',
    skills: u.skills,
    portfolio: u.portfolio,
    services: services.filter((s) => s.userId === u.id),
    hue: u.hue,
  }
}
