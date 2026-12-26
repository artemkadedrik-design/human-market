import { Link } from 'react-router-dom'
import { ArrowLeftRight, ArrowRight, MessageSquare, Search, Star, User } from 'lucide-react'
import { STATUS_LABEL, STATUS_STYLE } from '../lib/format'
import type { OrderStatus } from '../types'
import Reveal from '../components/Reveal'

const STEPS = [
  { icon: User, title: 'Create your profile', text: 'Sign up, describe what you do, add skills and portfolio items. You can be a client and a specialist at the same time.' },
  { icon: Search, title: 'Discover or offer', text: 'Search by name, skill, category or price. Or publish your own services with a price and a delivery time.' },
  { icon: ArrowLeftRight, title: 'Pay or exchange', text: 'Order a service for money, or propose a skill exchange when the specialist is open to swaps.' },
  { icon: MessageSquare, title: 'Talk and deliver', text: 'Use internal messages to agree on details. Specialists move the order through its statuses until it is done.' },
  { icon: Star, title: 'Leave a review', text: 'After completion, rate the specialist from 1 to 5. Average ratings are calculated automatically.' },
]

const STATUSES: [OrderStatus, string][] = [
  ['new', 'The client has sent an order or exchange proposal.'],
  ['accepted', 'The specialist agreed to do the work.'],
  ['in_progress', 'The work has started.'],
  ['completed', 'The work is delivered. The client can leave a review.'],
  ['cancelled', 'Either side stopped the order before completion.'],
]

export default function HowItWorks() {
  return (
    <div className="container-x py-14">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-lime">How it works</p>
      <h1 className="max-w-3xl text-4xl font-semibold sm:text-6xl">Simple for everyone. Fair for everyone.</h1>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {STEPS.map((s, i) => (
          <Reveal key={s.title} delay={(i % 2) * 0.06}>
            <div className="card flex h-full gap-5 p-6 transition hover:border-lime/40">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-panel text-lime">
                <s.icon size={22} />
              </span>
              <div>
                <p className="text-xs text-mute">Step {i + 1}</p>
                <h2 className="mt-1 text-lg font-medium">{s.title}</h2>
                <p className="mt-2 text-sm text-mute">{s.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-20 grid gap-10 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-3xl font-semibold">Order statuses</h2>
          <ul className="mt-6 space-y-3">
            {STATUSES.map(([status, text]) => (
              <li key={status} className="flex items-center gap-4 rounded-xl border border-line bg-card p-4">
                <span className={`w-28 shrink-0 rounded-full border px-3 py-1 text-center text-xs ${STATUS_STYLE[status]}`}>
                  {STATUS_LABEL[status]}
                </span>
                <span className="text-sm text-mute">{text}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="text-3xl font-semibold">Skill exchange</h2>
          <p className="mt-6 text-mute">
            Some specialists mark a service as open to exchange. Instead of paying, you offer one of your own skills.
            Person A offers Web Development, person B offers Graphic Design, and they agree to swap in messages. The
            exchange goes through the same statuses as a paid order, with a price of $0.
          </p>
          <Link to="/explore?exchange=1" className="btn btn-primary mt-8">
            Browse exchange offers <ArrowRight size={16} />
          </Link>
        </Reveal>
      </div>
    </div>
  )
}
