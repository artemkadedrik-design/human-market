import { useState, type FormEvent } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import type { User } from '../../types'
import { CATEGORIES } from '../../data/seed'
import { useStore } from '../../lib/store'
import { useToast } from '../../hooks/useToast'

export default function ProfileTab({ me }: { me: User }) {
  const { updateProfile, addSkill, removeSkill, addPortfolio, removePortfolio } = useStore()
  const toast = useToast()

  const [name, setName] = useState(me.name)
  const [headline, setHeadline] = useState(me.headline)
  const [location, setLocation] = useState(me.location)
  const [category, setCategory] = useState(me.category)
  const [bio, setBio] = useState(me.bio)
  const [contact, setContact] = useState(me.contact ?? '')
  const [error, setError] = useState('')

  const [skill, setSkill] = useState('')
  const [pTitle, setPTitle] = useState('')
  const [pDesc, setPDesc] = useState('')

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) return setError('Please enter your name.')
    setError('')
    updateProfile({ name: name.trim(), headline: headline.trim(), location: location.trim(), category, bio: bio.trim(), contact: contact.trim() })
    toast('Profile saved')
  }

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="card space-y-5 p-6">
        <h2 className="text-lg font-medium">Profile</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-name">Name</label>
            <input id="p-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="p-loc">Location</label>
            <input id="p-loc" className="input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="p-head">Headline</label>
          <input id="p-head" className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="What do you do, in one line?" />
        </div>
        <div>
          <label className="label" htmlFor="p-cat">Main category</label>
          <select id="p-cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="p-bio">About you</label>
          <textarea id="p-bio" className="input min-h-[120px]" value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="p-contact">Contact (visible to everyone)</label>
          <input id="p-contact" className="input" maxLength={200} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Telegram @username or email" />
        </div>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button type="submit" className="btn btn-primary">Save profile</button>
      </form>

      <section className="card p-6">
        <h2 className="text-lg font-medium">Skills</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {me.skills.length === 0 && <p className="text-sm text-mute">No skills yet. Add your first one below.</p>}
          {me.skills.map((s) => (
            <span key={s} className="chip !text-white">
              {s}
              <button type="button" aria-label={`Remove ${s}`} onClick={() => removeSkill(s)} className="text-mute hover:text-red-300">
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!skill.trim()) return
            addSkill(skill)
            setSkill('')
          }}
        >
          <input aria-label="New skill" className="input" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="e.g. Video editing" />
          <button type="submit" className="btn btn-primary shrink-0">
            <Plus size={16} /> Add
          </button>
        </form>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-medium">Portfolio</h2>
        <ul className="mt-4 space-y-3">
          {me.portfolio.length === 0 && <li className="text-sm text-mute">Show your best work to win clients.</li>}
          {me.portfolio.map((p) => (
            <li key={p.id} className="flex items-start justify-between gap-4 rounded-xl border border-line bg-panel p-4">
              <div>
                <p className="font-medium">{p.title}</p>
                <p className="mt-1 text-sm text-mute">{p.description}</p>
              </div>
              <button type="button" aria-label={`Delete ${p.title}`} onClick={() => removePortfolio(p.id)} className="text-mute hover:text-red-300">
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-5 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!pTitle.trim()) return
            addPortfolio({ title: pTitle, description: pDesc })
            setPTitle('')
            setPDesc('')
          }}
        >
          <input aria-label="Portfolio title" className="input" value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="Project title" />
          <textarea aria-label="Portfolio description" className="input min-h-[80px]" value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="What did you do?" />
          <button type="submit" className="btn btn-ghost w-fit">
            <Plus size={16} /> Add to portfolio
          </button>
        </form>
      </section>
    </div>
  )
}
