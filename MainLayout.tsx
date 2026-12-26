import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useStore } from '../lib/store'

export default function MainLayout() {
  const { loading, cloudError } = useStore()
  const { pathname } = useLocation()
  const section = pathname.split('/')[1] ?? ''

  // Scroll to top when moving between sections (not when switching dashboard tabs).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [section])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {cloudError && (
          <p role="alert" className="container-x py-3 text-sm text-red-300">{cloudError}</p>
        )}
        {loading ? <p className="container-x py-20 text-center text-mute">Loading…</p> : <Outlet />}
      </main>
      <Footer />
    </div>
  )
}
