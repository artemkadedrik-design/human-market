import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeftRight, ArrowRight, Flame, Search, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { CATEGORIES } from '../data/seed'
import { useStore } from '../lib/store'
import { categoryCount, ratingOf, trendingSkills, userById } from '../lib/selectors'
import Avatar from '../components/Avatar'
import CategoryCard from '../components/CategoryCard'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { RatingLine } from '../components/Stars'
import TalentCard from '../components/TalentCard'

const STEPS = [
  { title: 'Create your profile', text: 'Tell people who you are, add your skills and show your best work in a portfolio.' },
  { title: 'Discover or offer', text: 'Browse specialists by category, price and rating, or publish your own services.' },
  { title: 'Pay or exchange', text: 'Order a service for money, or propose a skill swap and keep your cash.' },
  { title: 'Deliver and review', text: 'Track every order to completion, talk in messages and leave an honest review.' },
]

export default function Home() {
  const { db, me } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    const term = q.trim()
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : '/explore')
  }

  const ranked = db.users
    .map((u) => ({ user: u, ...ratingOf(db, u.id) }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.avg - a.avg || b.count - a.count)
  const heroCards = ranked.slice(0, 3)
  const featured = ranked.slice(0, 6)

  const exchanges = db.services.filter((s) => s.exchangeOpen).slice(0, 4)
  const trending = trendingSkills(db, 14)

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-lime/10 blur-[120px]" />
        <div className="container-x relative grid items-center gap-14 pb-20 pt-16 lg:grid-cols-[1.25fr_1fr] lg:pb-28 lg:pt-24">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-1.5 text-xs tracking-[0.2em] text-mute"
            >
              <Sparkles size={13} className="text-lime" /> EVERY HUMAN HAS VALUE.
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="text-5xl font-semibold leading-[0.98] sm:text-6xl xl:text-[5.2rem]"
            >
              THE WORLD IS FULL OF TALENT.
              <span className="block text-lime">FIND YOUR VALUE.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mt-7 max-w-xl text-lg text-mute"
            >
              A place where skills become opportunities. Discover talented people, exchange knowledge and turn what
              you can do into something valuable.
            </motion.p>

            <motion.form
              onSubmit={onSearch}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-9 flex max-w-xl items-center gap-2 rounded-full border border-line bg-panel p-1.5 transition focus-within:border-lime/70"
              role="search"
            >
              <Search size={18} className="ml-4 shrink-0 text-mute" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search skills and people"
                placeholder="Try “logo design”, “React” or “Japanese”"
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-mute"
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-6 flex flex-wrap gap-3"
            >
              <Link to="/explore" className="btn btn-primary">
                Explore talents <ArrowRight size={16} />
              </Link>
              <Link to={me ? '/dashboard/services' : '/signup'} className="btn btn-ghost">
                Offer your skills
              </Link>
            </motion.div>
          </div>

          <div className="relative hidden flex-col gap-4 lg:flex">
            {heroCards.map(({ user, avg, count }, i) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: i % 2 ? 24 : 0, y: [0, -8, 0] }}
                transition={{
                  opacity: { duration: 0.6, delay: 0.3 + i * 0.12 },
                  x: { duration: 0.6, delay: 0.3 + i * 0.12 },
                  y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut' },
                }}
              >
                <Link
                  to={`/talent/${user.id}`}
                  className="card flex items-center gap-4 p-4 transition hover:border-lime/50 hover:shadow-glow"
                >
                  <Avatar name={user.name} hue={user.hue} size={56} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{user.name}</p>
                    <p className="truncate text-sm text-mute">{user.headline}</p>
                  </div>
                  <RatingLine avg={avg} count={count} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="container-x relative grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {[
            ['Specialists', db.users.length],
            ['Services', db.services.length],
            ['Categories', CATEGORIES.length],
            ['Open to exchange', db.services.filter((s) => s.exchangeOpen).length],
          ].map(([label, value]) => (
            <div key={label} className="bg-panel px-6 py-5">
              <p className="text-3xl font-semibold text-lime">{value}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-mute">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x pt-28">
        <Reveal>
          <SectionHeading eyebrow="Popular categories" title="Whatever you need, someone here can do it." link={{ to: '/categories', label: 'All categories' }} />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.id} delay={(i % 5) * 0.05}>
              <CategoryCard category={c} count={categoryCount(db, c.id)} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x pt-28">
        <Reveal>
          <SectionHeading eyebrow="Featured talents" title="Top rated by the community." link={{ to: '/explore', label: 'See everyone' }} />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map(({ user }, i) => (
            <TalentCard key={user.id} user={user} index={i} />
          ))}
        </div>
      </section>

      {/* SKILL EXCHANGE */}
      <section className="container-x pt-28">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-[90px]" />
          <div className="relative grid gap-12 lg:grid-cols-2">
            <Reveal>
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-lime">Skill exchange</p>
              <h2 className="text-3xl font-semibold sm:text-5xl">Your skill can be your currency.</h2>
              <p className="mt-5 max-w-md text-mute">
                No budget? Swap. A web developer builds a site, a designer creates the brand. Both sides get
                something valuable, no money changes hands.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-2xl border border-line bg-panel p-5">
                <div className="flex-1 text-center">
                  <p className="text-xs uppercase tracking-widest text-mute">Person A</p>
                  <p className="mt-1 font-medium">Web Development</p>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-lime text-ink">
                  <ArrowLeftRight size={18} />
                </span>
                <div className="flex-1 text-center">
                  <p className="text-xs uppercase tracking-widest text-mute">Person B</p>
                  <p className="mt-1 font-medium">Graphic Design</p>
                </div>
              </div>
              <Link to="/explore?exchange=1" className="btn btn-primary mt-8">
                Find exchange offers <ArrowRight size={16} />
              </Link>
            </Reveal>
            <div className="space-y-3">
              {exchanges.map((s, i) => {
                const owner = userById(db, s.userId)
                if (!owner) return null
                return (
                  <Reveal key={s.id} delay={i * 0.07}>
                    <Link
                      to={`/talent/${owner.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 transition hover:border-lime/50"
                    >
                      <Avatar name={owner.name} hue={owner.hue} size={44} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{s.title}</p>
                        <p className="mt-0.5 truncate text-xs text-mute">
                          {owner.name} · wants {s.exchangeWants}
                        </p>
                      </div>
                      <span className="chip shrink-0 group-hover:border-lime/50 group-hover:text-lime">
                        <ArrowLeftRight size={11} /> swap
                      </span>
                    </Link>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x pt-28">
        <Reveal>
          <SectionHeading eyebrow="How it works" title="From skill to opportunity in four steps." link={{ to: '/how-it-works', label: 'Learn more' }} />
        </Reveal>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.07}>
              <div className="card h-full p-6 transition hover:border-lime/40">
                <p className="text-5xl font-semibold text-line">0{i + 1}</p>
                <h3 className="mt-6 text-lg font-medium">{s.title}</h3>
                <p className="mt-2 text-sm text-mute">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TRENDING */}
      <section className="container-x pt-28">
        <Reveal>
          <SectionHeading eyebrow="Trending skills" title="What people are looking for right now." />
        </Reveal>
        <Reveal>
          <div className="flex flex-wrap gap-3">
            {trending.map(({ skill }, i) => (
              <Link
                key={skill}
                to={`/explore?q=${encodeURIComponent(skill)}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-5 py-2.5 text-sm transition hover:border-lime hover:text-lime"
              >
                {i < 3 && <Flame size={14} className="text-lime" />}
                {skill}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="container-x pt-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-panel px-6 py-16 text-center sm:px-16 sm:py-24">
            <div className="grid-bg pointer-events-none absolute inset-0" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/15 blur-[100px]" />
            <div className="relative">
              <p className="text-xs tracking-[0.3em] text-mute">YOUR SKILLS. YOUR VALUE. YOUR MARKET.</p>
              <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold sm:text-6xl">
                EVERY HUMAN <span className="text-lime">HAS VALUE.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-mute">
                Join for free, publish your first service in minutes and meet people who need exactly what you do.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link to={me ? '/dashboard' : '/signup'} className="btn btn-primary">
                  {me ? 'Open your dashboard' : 'Sign up free'} <ArrowRight size={16} />
                </Link>
                {!me && (
                  <Link to="/login" className="btn btn-ghost">
                    I already have an account
                  </Link>
                )}
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-mute">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-lime" /> Free to join</span>
                <span className="inline-flex items-center gap-1.5"><Users size={14} className="text-lime" /> Buyer and seller in one profile</span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
