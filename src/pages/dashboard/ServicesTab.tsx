import { useState, type FormEvent } from 'react'
import { ArrowLeftRight, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Service, User } from '../../types'
import { CATEGORIES } from '../../data/seed'
import { useStore, type ServiceInput } from '../../lib/store'
import { servicesOf } from '../../lib/selectors'
import { money } from '../../lib/format'
import { useToast } from '../../hooks/useToast'
import Modal from '../../components/Modal'

function ServiceForm({
  me,
  initial,
  onDone,
}: {
  me: User
  initial: Service | null
  onDone: () => void
}) {
  const { createService, updateService } = useStore()
  const toast = useToast()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState(initial?.category ?? me.category)
  const [price, setPrice] = useState(String(initial?.price ?? ''))
  const [days, setDays] = useState(String(initial?.deliveryDays ?? '7'))
  const [exchangeOpen, setExchangeOpen] = useState(initial?.exchangeOpen ?? false)
  const [wants, setWants] = useState(initial?.exchangeWants ?? '')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const p = Number(price)
    const d = Number(days)
    if (title.trim().length < 3) return setError('Give the service a title (at least 3 characters).')
    if (!Number.isFinite(p) || p < 1) return setError('Price must be at least $1.')
    if (!Number.isFinite(d) || d < 1) return setError('Delivery time must be at least 1 day.')
    const data: ServiceInput = {
      title: title.trim(),
      description: description.trim(),
      category,
      price: Math.round(p),
      deliveryDays: Math.round(d),
      exchangeOpen,
      exchangeWants: exchangeOpen ? wants.trim() : '',
    }
    const res = initial ? updateService(initial.id, data) : createService(data)
    if (!res.ok) return setError(res.error ?? 'Could not save the service.')
    toast(initial ? 'Service updated' : 'Service created')
    onDone()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="s-title">Title</label>
        <input id="s-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Logo design with 3 concepts" />
      </div>
      <div>
        <label className="label" htmlFor="s-desc">Description</label>
        <textarea id="s-desc" className="input min-h-[90px]" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label className="label" htmlFor="s-cat">Category</label>
          <select id="s-cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="s-price">Price (USD)</label>
          <input id="s-price" type="number" min={1} className="input" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="s-days">Delivery (days)</label>
          <input id="s-days" type="number" min={1} className="input" value={days} onChange={(e) => setDays(e.target.value)} />
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-[#C6FF5E]" checked={exchangeOpen} onChange={(e) => setExchangeOpen(e.target.checked)} />
        I am open to exchanging this service for another skill
      </label>
      {exchangeOpen && (
        <div>
          <label className="label" htmlFor="s-wants">Skills I would like in return</label>
          <input id="s-wants" className="input" value={wants} onChange={(e) => setWants(e.target.value)} placeholder="e.g. Graphic design, Copywriting" />
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onDone}>Cancel</button>
        <button type="submit" className="btn btn-primary">{initial ? 'Save changes' : 'Create service'}</button>
      </div>
    </form>
  )
}

export default function ServicesTab({ me }: { me: User }) {
  const { db, deleteService } = useStore()
  const toast = useToast()
  const [editing, setEditing] = useState<Service | 'new' | null>(null)
  const services = servicesOf(db, me.id)

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-mute">
          {services.length} service{services.length === 1 ? '' : 's'} published
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          <Plus size={16} /> New service
        </button>
      </div>

      {services.length ? (
        <div className="space-y-4">
          {services.map((s) => (
            <article key={s.id} className="card flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="min-w-0 flex-1">
                <h3 className="font-medium">{s.title}</h3>
                <p className="mt-1 text-sm text-mute">{s.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="chip capitalize">{s.category}</span>
                  <span className="chip">{s.deliveryDays} day{s.deliveryDays === 1 ? '' : 's'}</span>
                  {s.exchangeOpen && (
                    <span className="chip !border-lime/40 !text-lime">
                      <ArrowLeftRight size={11} /> exchange{s.exchangeWants ? `: ${s.exchangeWants}` : ''}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-2xl font-semibold text-lime">{money(s.price)}</p>
                <button type="button" aria-label={`Edit ${s.title}`} className="btn btn-ghost !px-3" onClick={() => setEditing(s)}>
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${s.title}`}
                  className="btn btn-danger !px-3"
                  onClick={() => {
                    if (window.confirm(`Delete "${s.title}"? Existing orders will stay in your history.`)) {
                      deleteService(s.id)
                      toast('Service deleted')
                    }
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="card px-6 py-16 text-center">
          <p className="text-lg font-medium">You have not published any services yet</p>
          <p className="mt-1 text-sm text-mute">Describe what you can do and set a price. You can also allow skill exchanges.</p>
          <button type="button" className="btn btn-primary mt-6" onClick={() => setEditing('new')}>
            <Plus size={16} /> Create your first service
          </button>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing && editing !== 'new' ? 'Edit service' : 'New service'}
      >
        {editing !== null && (
          <ServiceForm me={me} initial={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
        )}
      </Modal>
    </div>
  )
}
