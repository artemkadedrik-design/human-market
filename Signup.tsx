import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../data/seed'

export default function Signup() {
  const { register } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard/profile'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [category, setCategory] = useState('development')
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const res = await register({ name, email, password, category })
    if (!res.ok) return setError(res.error ?? 'Could not create the account.')
    navigate(from, { replace: true })
  }

  return (
    <div className="container-x grid place-items-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-3xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-mute">One account to buy, sell and exchange skills.</p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" autoComplete="name" required className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" required minLength={6} className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="mt-1.5 text-xs text-mute">At least 6 characters.</p>
          </div>
          <div>
            <label className="label" htmlFor="category">Your main field</label>
            <select id="category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <button type="submit" className="btn btn-primary w-full">Create account</button>
        </form>

        <p className="mt-6 text-center text-sm text-mute">
          Already a member?{' '}
          <Link to="/login" className="text-lime hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  )
}
