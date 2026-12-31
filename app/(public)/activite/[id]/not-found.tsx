import Link from 'next/link'
import { FOCUS_RING } from '@/lib/utils/styles'

// Affiché quand `notFound()` est déclenché dans page.tsx (id inconnu dans la table `activities`, ou mal formé)
export default function ActivityNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-16 shadow-card text-center">
      <span role="img" aria-label="Activité introuvable" className="text-6xl">
        🔍
      </span>
      <h1 className="font-display text-xl font-extrabold text-ink md:text-2xl">Activité introuvable</h1>
      <p className="max-w-sm text-sm text-muted">
        Cette activité n&apos;existe pas ou a peut-être été retirée.
      </p>
      <Link
        href="/liste"
        className={`inline-flex min-h-11 items-center rounded-full bg-brand-tint px-5 font-display text-sm font-bold text-brand-ink transition-colors hover:bg-surface ${FOCUS_RING}`}
      >
        Voir toutes les activités
      </Link>
    </div>
  )
}
