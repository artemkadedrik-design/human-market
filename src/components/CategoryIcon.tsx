import {
  Briefcase,
  Camera,
  Code,
  Dumbbell,
  GraduationCap,
  Leaf,
  Megaphone,
  Music,
  Palette,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

const MAP: Record<string, LucideIcon> = {
  Code,
  Palette,
  GraduationCap,
  Camera,
  Music,
  Megaphone,
  Dumbbell,
  Briefcase,
  Leaf,
  Wrench,
}

export default function CategoryIcon({
  name,
  size = 22,
  className = '',
}: {
  name: string
  size?: number
  className?: string
}) {
  const Icon = MAP[name] ?? Sparkles
  return <Icon size={size} className={className} />
}
