import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { OrderType, Service } from '../types'
import { useStore } from '../lib/store'
import { servicesOf } from '../lib/selectors'
import { money } from '../lib/format'
import { useToast } from '../hooks/useToast'

export default function OrderForm({
  service,
  initialType = 'paid',
  onClose,
}: {
  service: Service
  initialType?: OrderType
  onClose: () => void
}) {
  const { db, me, placeOrder } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [type, setType] = useState<OrderType>(service.exchangeOpen ? initialType : 'paid')
  const [offered, setOffered] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const suggestions = me ? [...me.skills, ...servicesOf(db, me.id).map((s) => s.title)] : []

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!me) {
      onClose()
      navigate('/login', { state: { from: `/talent/${service.userId}` } })
      return
    }
    const res = placeOrder({ serviceId: service.id, type, note, offeredSkill: offered })
    if (!res.ok) {
      setError(res.error ?? 'Something went wrong.')
      return
    }
    toast(type === 'exchange' ? 'Exchange proposal sent' : 'Order sent')
    onClose()
    navigate('/dashboard/orders')
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="rounded-xl border border-line bg-panel p-4 text-sm">
        <p className="font-medium">{service.title}</p>
        <p className="mt-1 text-mute">
          {money(service.price)} · {service.deliveryDays} day{service.deliveryDays === 1 ? '' : 's'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Order type">
        <button
          type="button"
          role="radio"
          aria-checked={type === 'paid'}
          onClick={() => setType('paid')}
          className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
            type === 'paid' ? 'border-lime bg-lime/10' : 'border-line hover:border-mute'
          }`}
        >
          <span className="block font-medium">Pay {money(service.price)}</span>
          <span className="text-xs text-mute">Standard order</span>
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={type === 'exchange'}
          disabled={!service.exchangeOpen}
          onClick={() => setType('exchange')}
          className={`rounded-xl border px-4 py-3 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
            type === 'exchange' ? 'border-lime bg-lime/10' : 'border-line hover:border-mute'
          }`}
        >
          <span className="block font-medium">Exchange skills</span>
          <span className="text-xs text-mute">{service.exchangeOpen ? 'No money' : 'Not offered'}</span>
        </button>
      </div>

      {type === 'exchange' && (
        <div>
          <label className="label" htmlFor="offered">
            Your skill in return
          </label>
          <input
            id="offered"
            className="input"
            list="my-skills"
            value={offered}
            onChange={(e) => setOffered(e.target.value)}
            placeholder="e.g. Graphic design"
          />
          <datalist id="my-skills">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {service.exchangeWants && (
            <p className="mt-2 text-xs text-mute">They are interested in: {service.exchangeWants}</p>
          )}
        </div>
      )}

      <div>
        <label className="label" htmlFor="note">
          Message
        </label>
        <textarea
          id="note"
          className="input min-h-[110px]"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Describe what you need and any deadlines."
        />
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {me ? (type === 'exchange' ? 'Propose exchange' : 'Place order') : 'Log in to continue'}
        </button>
      </div>
    </form>
  )
}
