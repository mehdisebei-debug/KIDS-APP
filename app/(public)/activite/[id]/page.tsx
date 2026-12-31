import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getActivityById } from '@/lib/data/activities'
import { CATEGORY_LABELS } from '@/lib/types/activity'
import { ageRangeLabel, eventDateRangeLabel, eventVenueLabel, priceLabel } from '@/lib/utils/format'
import { FOCUS_RING } from '@/lib/utils/styles'
import CategoryBadge from '@/components/ui/CategoryBadge'
import ErrorState from '@/components/ui/ErrorState'

interface ActivityPageProps {
  params: { id: string }
}

export const dynamic = 'force-dynamic' // données fraîches à chaque visite

// Fiche détail — Server Component async : la base est lue côté serveur pendant le rendu
export default async function ActivityPage({ params }: ActivityPageProps) {
  const { activity, error } = await getActivityById(params.id)

  // Base indisponible : distinct de « introuvable »
  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/liste" className={`inline-flex min-h-11 items-center text-sm font-bold text-brand-ink hover:underline ${FOCUS_RING}`}>
          ← Retour à la liste
        </Link>
        <ErrorState message="Impossible de charger cette activité pour le moment." />
      </div>
    )
  }

  // Id inconnu ou mal formé → not-found.tsx
  if (!activity) {
    notFound()
  }

  const { label, emoji } = CATEGORY_LABELS[activity.category]
  // JSONB libre en base : on n'affiche que les entrées « jour : texte »
  const openingHours = Object.entries(activity.opening_hours).filter(
    ([, hours]) => typeof hours === 'string'
  )

  return (
    <div className="space-y-6">
      <Link href="/liste" className={`inline-flex min-h-11 items-center text-sm font-bold text-brand-ink hover:underline ${FOCUS_RING}`}>
        ← Retour à la liste
      </Link>

      {/* Visuel placeholder */}
      <div className="flex h-48 items-center justify-center rounded-3xl bg-surface text-7xl md:h-64">
        <span role="img" aria-label={label}>
          {emoji}
        </span>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <CategoryBadge category={activity.category} />
          {activity.verified && (
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
              ✓ Vérifié
            </span>
          )}
        </div>
        <h1 className="mb-1 font-display text-2xl font-extrabold text-ink md:text-3xl">{activity.name}</h1>
        {activity.date_start && (
          <p className="text-sm font-bold text-brand-ink">
            {eventDateRangeLabel(activity.date_start, activity.date_end)}
          </p>
        )}
        {activity.reviews_count > 0 && (
          <p className="text-sm text-ink-soft">
            ⭐ {activity.avg_rating.toFixed(1)} · {activity.reviews_count} avis
          </p>
        )}
      </div>

      {/* Infos clés */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-muted">Âge</p>
          <p className="font-semibold">👶 {ageRangeLabel(activity.age_min, activity.age_max)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-muted">Prix</p>
          <p className="font-semibold">💶 {priceLabel(activity.price_min, activity.price_max)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-muted">Adresse</p>
          <p className="text-sm font-semibold">📍 {eventVenueLabel(activity)}</p>
        </div>
      </div>

      {activity.description && (
        <section>
          <h2 className="mb-2 font-display font-bold text-ink">À propos</h2>
          <p className="text-ink-soft">{activity.description}</p>
        </section>
      )}

      {openingHours.length > 0 && (
        <section>
          <h2 className="mb-2 font-display font-bold text-ink">Horaires</h2>
          <ul className="space-y-1 text-sm text-ink-soft">
            {openingHours.map(([days, hours]) => (
              <li key={days} className="flex justify-between rounded-lg bg-white px-3 py-2">
                <span className="capitalize">{days}</span>
                <span className="font-medium">{hours}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activity.tags.length > 0 && (
        <section>
          <h2 className="mb-2 font-display font-bold text-ink">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {activity.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-surface px-3 py-1 text-xs text-ink-soft"
              >
                #{tag}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
