'use client'

import { CATEGORY_STYLES, type Category } from '@/lib/types/activity'

interface ChipProps {
  label: string
  emoji?: string
  active: boolean
  onClick: () => void
  tone?: Category // si fourni, l'état actif prend les couleurs de la catégorie
}

// Puce (pilule) sélectionnable — filtres de catégorie, tranches d'âge, « Gratuit »…
// min-h-11 = 44 px : zone tactile minimale recommandée sur mobile.
export default function Chip({ label, emoji, active, onClick, tone }: ChipProps) {
  const activeClasses = tone
    ? `${CATEGORY_STYLES[tone].bg} ${CATEGORY_STYLES[tone].text}`
    : 'bg-brand-tint text-brand-ink'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 font-body text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink ${
        active ? activeClasses : 'bg-white text-ink-soft shadow-card hover:bg-surface'
      }`}
    >
      {emoji && <span aria-hidden="true">{emoji}</span>}
      {label}
    </button>
  )
}
