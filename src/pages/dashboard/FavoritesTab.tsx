import { Link } from 'react-router-dom'
import type { User } from '../../types'
import { useStore } from '../../lib/store'
import TalentCard from '../../components/TalentCard'

export default function FavoritesTab({ me }: { me: User }) {
  const { db } = useStore()
  const favorites = (db.favorites[me.id] ?? [])
    .map((id) => db.users.find((u) => u.id === id))
    .filter((u): u is User => !!u)

  if (!favorites.length) {
    return (
      <div className="card px-6 py-16 text-center">
        <p className="text-lg font-medium">No favourites yet</p>
        <p className="mt-1 text-sm text-mute">Tap the heart on a specialist to save them here.</p>
        <Link to="/explore" className="btn btn-primary mt-6">
          Explore talents
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {favorites.map((u, i) => (
        <TalentCard key={u.id} user={u} index={i} />
      ))}
    </div>
  )
}
