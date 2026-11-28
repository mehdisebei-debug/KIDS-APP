import Link from 'next/link'
import { FOCUS_RING } from '@/lib/utils/styles'

interface EmptyStateAction {
  label: string
  href: string
}

interface EmptyStateProps {
  emoji: string
  title: string
  hint?: string
  action?: EmptyStateAction
}

// État vide (aucun résultat) : neutre et encourageant, jamais en rouge (≠ erreur)
export default function EmptyState({ emoji, title, hint, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <span className="text-5xl" aria-hidden="true">
        {emoji}
      </span>
      <p className="mt-3 font-display text-lg font-bold text-ink">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-sm text-muted">{hint}</p>}
      {action && (
        <Link
          href={action.href}
          className={`mt-4 inline-flex min-h-11 items-center rounded-full bg-brand-tint px-5 font-display text-sm font-bold text-brand-ink transition-colors hover:bg-surface ${FOCUS_RING}`}
        >
          {action.label}
        </Link>
      )}
    </div>
  )
}
