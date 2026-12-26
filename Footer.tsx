import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-28 border-t border-line bg-panel">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.2em]">
            <span className="h-2.5 w-2.5 rounded-full bg-lime shadow-glow" />
            HUMAN MARKET
          </p>
          <p className="mt-5 text-2xl font-semibold leading-tight">EVERY HUMAN HAS VALUE.</p>
          <p className="mt-2 text-sm tracking-widest text-mute">YOUR SKILLS. YOUR VALUE. YOUR MARKET.</p>
        </div>
        <nav aria-label="Footer" className="space-y-3 text-sm text-mute">
          <p className="mb-4 text-xs uppercase tracking-widest text-white">Platform</p>
          <Link className="block hover:text-lime" to="/explore">Explore</Link>
          <Link className="block hover:text-lime" to="/categories">Categories</Link>
          <Link className="block hover:text-lime" to="/how-it-works">How it works</Link>
          <Link className="block hover:text-lime" to="/community">Community</Link>
        </nav>
        <nav aria-label="Account" className="space-y-3 text-sm text-mute">
          <p className="mb-4 text-xs uppercase tracking-widest text-white">Account</p>
          <Link className="block hover:text-lime" to="/login">Log in</Link>
          <Link className="block hover:text-lime" to="/signup">Sign up</Link>
          <Link className="block hover:text-lime" to="/dashboard">Dashboard</Link>
        </nav>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-mute">
        Demo version: data is stored in your browser only. © {new Date().getFullYear()} Human Market
      </div>
    </footer>
  )
}
