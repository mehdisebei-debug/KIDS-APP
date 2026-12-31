import Link from 'next/link'
import type { Activity } from '@/lib/types/activity'
import { CATEGORY_LABELS, CATEGORY_STYLES } from '@/lib/types/activity'
import { ageRangeLabel, priceLabel } from '@/lib/utils/format'

interface ActivityCardProps {
  activity: Activity
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  const { label, emoji } = CATEGORY_LABELS[activity.category]

  return (
    <Link
      href={`/activite/${activity.id}`}
      className="block overflow-hidden rounded-2xl bg-white shadow-card transition hover:shadow-raised"
    >
      {/* Visuel placeholder en attendant les vraies images : fond clair de la catégorie */}
      <div
        className={`flex h-32 items-center justify-center text-5xl md:h-40 ${CATEGORY_STYLES[activity.category].bg}`}
      >
        <span role="img" aria-label={label}>
          {emoji}
        </span>
      </div>

      <div className="p-4">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-xs font-medium text-muted">{label}</span>
          {activity.verified && (
            <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-ink-soft">
              Vérifié
            </span>
          )}
        </div>

        <h3 className="mb-1 font-display font-bold text-ink">{activity.name}</h3>

        {activity.description && (
          <p className="mb-3 line-clamp-2 text-sm text-ink-soft">{activity.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
          <span>👶 {ageRangeLabel(activity.age_min, activity.age_max)}</span>
          <span>💶 {priceLabel(activity.price_min, activity.price_max)}</span>
          {/* Sans avis, la note vaut 0 en base : ne pas afficher un faux « 0.0 » */}
          {activity.reviews_count > 0 && (
            <span>
              ⭐ {activity.avg_rating.toFixed(1)}{' '}
              <span className="text-muted">({activity.reviews_count})</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
