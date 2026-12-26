import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronLeft, Inbox, Send } from 'lucide-react'
import type { User } from '../../types'
import { useStore } from '../../lib/store'
import { threadsFor, userById } from '../../lib/selectors'
import { timeAgo } from '../../lib/format'
import Avatar from '../../components/Avatar'

export default function MessagesTab({ me }: { me: User }) {
  const { db, sendMessage, markThreadRead } = useStore()
  const [params, setParams] = useSearchParams()
  const to = params.get('to')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const threads = threadsFor(db, me.id)
  const active = to && to !== me.id ? userById(db, to) : undefined

  const conversation = active
    ? db.messages
        .filter((m) => (m.fromId === me.id && m.toId === active.id) || (m.fromId === active.id && m.toId === me.id))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    : []

  const unreadInActive = active ? conversation.filter((m) => m.toId === me.id && !m.read).length : 0
  useEffect(() => {
    if (active && unreadInActive > 0) markThreadRead(active.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, unreadInActive])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [conversation.length, active?.id])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!active) return
    const res = sendMessage(active.id, text)
    if (!res.ok) return setError(res.error ?? 'Could not send.')
    setError('')
    setText('')
  }

  const showList = !active

  return (
    <div className="card grid min-h-[520px] overflow-hidden md:grid-cols-[290px_1fr]">
      {/* thread list */}
      <div className={`border-line md:border-r ${showList ? 'block' : 'hidden md:block'}`}>
        {threads.length === 0 && !active ? (
          <div className="grid h-full place-items-center p-8 text-center">
            <div>
              <Inbox className="mx-auto text-mute" />
              <p className="mt-3 text-sm text-mute">No conversations yet. Open a specialist's profile and tap Message.</p>
              <Link to="/explore" className="btn btn-ghost mt-4">Explore talents</Link>
            </div>
          </div>
        ) : (
          <ul>
            {threads.map(({ other, last, unread }) => (
              <li key={other.id}>
                <button
                  type="button"
                  onClick={() => setParams({ to: other.id })}
                  className={`flex w-full items-center gap-3 border-b border-line p-4 text-left transition hover:bg-panel ${active?.id === other.id ? 'bg-panel' : ''}`}
                >
                  <Avatar name={other.name} hue={other.hue} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{other.name}</p>
                    <p className="truncate text-xs text-mute">{last.fromId === me.id ? 'You: ' : ''}{last.text}</p>
                  </div>
                  {unread > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[11px] font-semibold text-ink">{unread}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* conversation */}
      <div className={`flex-col ${showList ? 'hidden md:flex' : 'flex'}`}>
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b border-line p-4">
              <button type="button" aria-label="Back to conversations" className="md:hidden" onClick={() => setParams({})}>
                <ChevronLeft size={20} />
              </button>
              <Avatar name={active.name} hue={active.hue} size={36} />
              <Link to={`/talent/${active.id}`} className="text-sm font-medium hover:text-lime">
                {active.name}
              </Link>
            </div>
            <div className="max-h-[420px] min-h-[300px] flex-1 space-y-3 overflow-y-auto p-4">
              {conversation.length === 0 && (
                <p className="py-10 text-center text-sm text-mute">Say hello to {active.name.split(' ')[0]} 👋</p>
              )}
              {conversation.map((m) => {
                const mine = m.fromId === me.id
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'bg-lime text-ink' : 'border border-line bg-panel'}`}>
                      <p className="whitespace-pre-wrap break-words">{m.text}</p>
                      <p className={`mt-1 text-[10px] ${mine ? 'text-ink/60' : 'text-mute'}`}>{timeAgo(m.createdAt)}</p>
                    </div>
                  </div>
                )
              })}
              <div ref={endRef} />
            </div>
            <form onSubmit={submit} className="border-t border-line p-3">
              {error && <p role="alert" className="mb-2 text-xs text-red-300">{error}</p>}
              <div className="flex gap-2">
                <input aria-label="Message" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" />
                <button type="submit" className="btn btn-primary shrink-0" aria-label="Send">
                  <Send size={16} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-8 text-sm text-mute">Select a conversation</div>
        )}
      </div>
    </div>
  )
}
