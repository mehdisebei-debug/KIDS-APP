import Link from 'next/link'
import { FOCUS_RING } from '@/lib/utils/styles'

interface ErrorStateProps {
  message: string // message humain, jamais une erreur technique brute
  retryHref?: string // si fourni, affiche un bouton « Réessayer »
}

// État d'erreur de chargement : message compréhensible + possibilité de réessayer
export default function ErrorState({ message, retryHref }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-tile bg-surface px-4 py-10 text-center"
    >
      <span className="text-4xl" aria-hidden="true">
        😕
      </span>
      <p className="mt-3 max-w-xs font-display text-base font-bold text-ink">{message}</p>
      {retryHref && (
        <Link
          href={retryHref}
          className={`mt-4 inline-flex min-h-11 items-center rounded-full bg-white px-5 font-display text-sm font-bold text-brand-ink shadow-card transition-colors hover:bg-brand-tint ${FOCUS_RING}`}
        >
          Réessayer
        </Link>
      )}
    </div>
  )
}
