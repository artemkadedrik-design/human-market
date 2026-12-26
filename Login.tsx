import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { isCloud } from '../lib/cloud'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../data/seed'

export default function Login() {
  const { login, loginDemo } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const res = await login(email, password)
    if (!res.ok) return setError(res.error ?? 'Could not log in.')
    navigate(from, { replace: true })
  }

  return (
    <div className="container-x grid place-items-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-3xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-sm text-mute">Log in to manage your services, orders and messages.</p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <button type="submit" className="btn btn-primary w-full">Log in</button>
        </form>

        {!isCloud && (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-panel p-4 text-sm">
          <p className="font-medium">Just looking around?</p>
          <p className="mt-1 text-xs text-mute">
            Demo account: {DEMO_EMAIL} / {DEMO_PASSWORD}. It comes with orders, messages and notifications.
          </p>
          <button
            type="button"
            className="btn btn-ghost mt-3 w-full"
            onClick={() => {
              loginDemo()
              navigate(from, { replace: true })
            }}
          >
            Continue with demo account
          </button>
        </div>
        )}

        <p className="mt-6 text-center text-sm text-mute">
          New here?{' '}
          <Link to="/signup" state={{ from }} className="text-lime hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
