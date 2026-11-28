import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { EventRow } from '@/lib/types/event'
import { createPublicServerClient } from '@/lib/supabase/server'
import { CATEGORY_STYLES } from '@/lib/types/activity'
import { ageRangeLabel, eventDateRangeLabel, eventVenueLabel, priceLabel } from '@/lib/utils/format'
import { FOCUS_RING } from '@/lib/utils/styles'
import ErrorState from '@/components/ui/ErrorState'

interface EventPageProps {
  params: { id: string }
}

export const dynamic = 'force-dynamic' // données fraîches à chaque visite

// Récupère un événement par id depuis Supabase (clé publique anon, lecture seule via RLS).
// `data` vaut `null` (sans erreur) si l'id ne correspond à aucune ligne — traduit en 404.
async function getEvent(id: string): Promise<{ event: EventRow | null; error: string | null }> {
  const supabase = createPublicServerClient()
  if (!supabase) return { event: null, error: 'Supabase non configuré' }

  const { data, error } = await supabase.from('events').select('*').eq('id', id).maybeSingle()

  if (error) return { event: null, error: error.message }
  return { event: (data as EventRow | null) ?? null, error: null }
}

// Fiche détail d'un événement — Server Component async : les données Supabase sont
// chargées côté serveur pendant le rendu (pas de useEffect ni de state de loading client)
export default async function EventPage({ params }: EventPageProps) {
  const { event, error } = await getEvent(params.id)

  // État error : problème de config ou de requête Supabase, distinct du 404
  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/" className={`inline-flex min-h-11 items-center text-sm font-bold text-brand-ink hover:underline ${FOCUS_RING}`}>
          ← Retour à l&apos;accueil
        </Link>
        <ErrorState message="Impossible de charger cet événement pour le moment." />
      </div>
    )
  }

  // État empty : aucun événement pour cet id → page 404 dédiée (not-found.tsx)
  if (!event) {
    notFound()
  }

  const venue = eventVenueLabel(event)

  return (
    <div className="space-y-6">
      <Link href="/" className={`inline-flex min-h-11 items-center text-sm font-bold text-brand-ink hover:underline ${FOCUS_RING}`}>
        ← Retour
      </Link>

      {/* Image de l'événement, ou visuel placeholder si image_url est vide */}
      {event.image_url ? (
        <div className="relative h-48 overflow-hidden rounded-3xl md:h-64">
          <Image
            src={event.image_url}
            alt={event.name}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ) : (
        <div className={`flex h-48 items-center justify-center rounded-3xl text-7xl md:h-64 ${CATEGORY_STYLES.EVENEMENT.bg}`}>
          <span role="img" aria-label="Événement">
            🎪
          </span>
        </div>
      )}

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-ink">
          {eventDateRangeLabel(event.date_start, event.date_end)}
        </p>
        <h1 className="mb-1 font-display text-2xl font-extrabold text-ink md:text-3xl">{event.name}</h1>
      </div>

      {/* Infos clés */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-muted">Âge</p>
          <p className="font-semibold">👶 {ageRangeLabel(event.age_min, event.age_max)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-muted">Prix</p>
          <p className="font-semibold">💶 {priceLabel(event.price_min, event.price_max)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-muted">Lieu</p>
          <p className="text-sm font-semibold">📍 {venue || 'Lieu non précisé'}</p>
        </div>
      </div>

      {event.description && (
        <section>
          <h2 className="mb-2 font-display font-bold text-ink">À propos</h2>
          <p className="text-ink-soft">{event.description}</p>
        </section>
      )}
    </div>
  )
}
