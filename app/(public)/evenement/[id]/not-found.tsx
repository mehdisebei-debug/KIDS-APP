import Link from 'next/link'
import { FOCUS_RING } from '@/lib/utils/styles'

// Affiché quand `notFound()` est déclenché dans page.tsx (id inconnu dans la table `events`)
export default function EventNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-16 shadow-card text-center">
      <span role="img" aria-label="Événement introuvable" className="text-6xl">
        🎪
      </span>
      <h1 className="font-display text-xl font-extrabold text-ink md:text-2xl">Événement introuvable</h1>
      <p className="max-w-sm text-sm text-muted">
        Cet événement n&apos;existe pas ou a peut-être été retiré.
      </p>
      <Link
        href="/"
        className={`inline-flex min-h-11 items-center rounded-full bg-brand-tint px-5 font-display text-sm font-bold text-brand-ink transition-colors hover:bg-surface ${FOCUS_RING}`}
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  )
}
