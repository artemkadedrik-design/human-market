import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { Category } from '../types'
import CategoryIcon from './CategoryIcon'

export default function CategoryCard({ category, count }: { category: Category; count: number }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
      <Link
        to={`/explore?category=${category.id}`}
        className="group card relative flex h-full flex-col justify-between overflow-hidden p-5 transition-colors hover:border-lime/50"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime/0 blur-3xl transition-colors duration-500 group-hover:bg-lime/20" />
        <div className="flex items-start justify-between">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel text-lime transition group-hover:bg-lime group-hover:text-ink">
            <CategoryIcon name={category.icon} />
          </span>
          <ArrowUpRight size={18} className="text-mute transition group-hover:text-lime" />
        </div>
        <div className="mt-8">
          <h3 className="text-lg font-medium">{category.name}</h3>
          <p className="mt-1 text-sm text-mute">
            {count} specialist{count === 1 ? '' : 's'}
          </p>
        </div>
      </Link>
    </motion.div>
  )
}
