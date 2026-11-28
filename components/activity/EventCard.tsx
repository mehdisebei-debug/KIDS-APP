import Image from 'next/image'
import Link from 'next/link'
import type { EventRow } from '@/lib/types/event'
import { CATEGORY_STYLES } from '@/lib/types/activity'
import { ageRangeLabel, priceLabel } from '@/lib/utils/format'

interface EventCardProps {
  event: EventRow
}

// Ex : "sam. 18 juil." ou "18 juil. - 5 oct."
function dateRangeLabel(event: EventRow): string {
  const start = new Date(event.date_start)
  const end = event.date_end ? new Date(event.date_end) : null
  const fmt: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }

  if (!end || start.toDateString() === end.toDateString()) {
    return start.toLocaleDateString('fr-FR', { weekday: 'short', ...fmt })
  }
  return `${start.toLocaleDateString('fr-FR', fmt)} - ${end.toLocaleDateString('fr-FR', fmt)}`
}

export default function EventCard({ event }: EventCardProps) {
  return (
    <Link
      href={`/evenement/${event.id}`}
      className="block overflow-hidden rounded-2xl bg-white shadow-card transition hover:shadow-raised"
    >
      {/* Image de l'événement, ou visuel placeholder */}
      {event.image_url ? (
        <div className="relative h-32 md:h-40">
          <Image
            src={event.image_url}
            alt={event.name}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ) : (
        <div
          className={`flex h-32 items-center justify-center text-5xl md:h-40 ${CATEGORY_STYLES.EVENEMENT.bg}`}
        >
          <span role="img" aria-label="Événement">
            🎪
          </span>
        </div>
      )}

      <div className="space-y-1.5 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-ink">
          {dateRangeLabel(event)}
          {event.city ? ` · ${event.city}` : ''}
        </p>
        <h3 className="line-clamp-2 font-display font-bold text-ink">{event.name}</h3>
        {event.description && (
          <p className="line-clamp-2 text-sm text-ink-soft">{event.description}</p>
        )}
        <p className="pt-1 text-xs text-muted">
          {ageRangeLabel(event.age_min, event.age_max)} ·{' '}
          {priceLabel(event.price_min, event.price_max)}
        </p>
      </div>
    </Link>
  )
}
