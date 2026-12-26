import type { DB } from '../types'
import { isSupabaseConfigured } from './supabase'

export const DB_VERSION = 1
// С подключённой общей базой демо-данные не смешиваются с настоящими.
const KEY = isSupabaseConfigured ? 'human-market:cloud-db' : 'human-market:db'

/**
 * Storage adapter. The demo uses localStorage. To move to Supabase later,
 * implement this same interface against your tables (see src/lib/supabase.ts
 * and supabase/schema.sql) and pass it to the store.
 */
export interface DataAdapter {
  load(): DB | null
  save(db: DB): void
  clear(): void
}

export const localAdapter: DataAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as DB
      return parsed && parsed.version === DB_VERSION ? parsed : null
    } catch {
      return null
    }
  },
  save(db) {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {
      /* storage is full or blocked (private mode): the app keeps working in memory */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
  },
}
