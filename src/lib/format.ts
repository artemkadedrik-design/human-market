import type { OrderStatus } from '../types'

export const money = (n: number) => `$${n.toLocaleString('en-US')}`

export function timeAgo(iso: string): string {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (s < 60) return 'just now'
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'New',
  accepted: 'Accepted',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const STATUS_STYLE: Record<OrderStatus, string> = {
  new: 'border-lime/50 text-lime',
  accepted: 'border-sky-400/50 text-sky-300',
  in_progress: 'border-amber-400/50 text-amber-300',
  completed: 'border-emerald-400/50 text-emerald-300',
  cancelled: 'border-red-400/40 text-red-300',
}

/** Button text for moving an order into a status. */
export const ACTION_LABEL: Record<OrderStatus, string> = {
  new: 'New',
  accepted: 'Accept',
  in_progress: 'Start work',
  completed: 'Mark completed',
  cancelled: 'Cancel order',
}
