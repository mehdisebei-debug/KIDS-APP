'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Map, { Marker, NavigationControl, Popup } from 'react-map-gl/mapbox'
import type { ErrorEvent } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Activity } from '@/lib/types/activity'
import { CATEGORY_LABELS } from '@/lib/types/activity'
import { ageRangeLabel, priceLabel } from '@/lib/utils/format'
import { FOCUS_RING } from '@/lib/utils/styles'
import NoActivityYet from '@/components/activity/NoActivityYet'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'

interface ActivityMapProps {
  activities: Activity[]
  loading: boolean
  error: string | null
}

// Le token est injecté au build par Next (préfixe NEXT_PUBLIC_) — jamais de clé en dur
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ''

const MAP_STYLE = 'mapbox://styles/mapbox/streets-v12'

// Vue initiale : centre de l'Île-de-France
const INITIAL_VIEW_STATE = {
  latitude: 48.86,
  longitude: 2.35,
  zoom: 10,
}

// Une activité sans coordonnées exploitables n'est simplement pas affichée
function hasValidCoordinates(activity: Activity): boolean {
  const { lat, lng } = activity
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false
  if (lat === 0 && lng === 0) return false
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
}

// Erreur d'authentification Mapbox (token absent, invalide ou restreint)
function isUnauthorizedError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const status = 'status' in error ? (error as { status?: unknown }).status : undefined
  if (status === 401 || status === 403) return true
  const message = 'message' in error ? (error as { message?: unknown }).message : undefined
  return typeof message === 'string' && /401|403|unauthorized|access token/i.test(message)
}

export default function ActivityMap({ activities, loading, error }: ActivityMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mapError, setMapError] = useState<string | null>(null)
  const mapLoadedRef = useRef(false)

  const mappableActivities = useMemo(() => activities.filter(hasValidCoordinates), [activities])

  const selectedActivity = useMemo(
    () => mappableActivities.find((activity) => activity.id === selectedId) ?? null,
    [mappableActivities, selectedId],
  )

  // État erreur : données indisponibles
  if (error) {
    return <ErrorState message="Impossible de charger les activités pour le moment." />
  }

  // État vide : rien n'est publié, une carte nue n'aiderait pas le parent
  if (!loading && activities.length === 0) {
    return (
      <div className="flex h-[70vh] w-full items-center justify-center rounded-3xl bg-white md:h-[72vh]">
        <NoActivityYet />
      </div>
    )
  }

  // État erreur : pas de token Mapbox, ou carte impossible à initialiser
  if (!MAPBOX_TOKEN || mapError) {
    return (
      <div className="flex h-[70vh] w-full items-center justify-center rounded-3xl bg-white md:h-[72vh]">
        <EmptyState
          emoji="🗺️"
          title="Carte indisponible pour le moment"
          hint="Réessaie plus tard, ou retrouve toutes les activités dans Explorer."
          action={{ label: 'Ouvrir Explorer', href: '/liste' }}
        />
      </div>
    )
  }

  // État chargement : squelette occupant la zone de la carte (pas d'écran blanc)
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Chargement de la carte"
        className="flex h-[70vh] w-full items-center justify-center rounded-3xl bg-surface md:h-[72vh]"
      >
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
        <span className="sr-only">Chargement de la carte...</span>
      </div>
    )
  }

  return (
    // z-0 : la carte et ses popups restent sous la BottomNav (z-20)
    <div className="relative z-0 h-[70vh] w-full overflow-hidden rounded-3xl border border-line md:h-[72vh]">
      <Map
        initialViewState={INITIAL_VIEW_STATE}
        mapStyle={MAP_STYLE}
        mapboxAccessToken={MAPBOX_TOKEN}
        style={{ width: '100%', height: '100%' }}
        onLoad={() => {
          mapLoadedRef.current = true
        }}
        onError={(event: ErrorEvent) => {
          // Erreur bloquante uniquement si la carte n'a jamais chargé ou si le token est refusé
          if (!mapLoadedRef.current || isUnauthorizedError(event.error)) {
            setMapError('Carte indisponible pour le moment')
          }
        }}
      >
        <NavigationControl position="top-right" showCompass={false} />

        {mappableActivities.map((activity) => {
          const { emoji, label } = CATEGORY_LABELS[activity.category]
          return (
            <Marker
              key={activity.id}
              latitude={activity.lat}
              longitude={activity.lng}
              anchor="bottom"
              onClick={(event) => {
                // Évite que le clic atteigne la carte et referme aussitôt la popup
                event.originalEvent.stopPropagation()
                setSelectedId(activity.id)
              }}
            >
              <button
                type="button"
                aria-label={`${activity.name} — ${label}`}
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-xl shadow-card transition hover:scale-110 ${FOCUS_RING}`}
              >
                <span aria-hidden="true">{emoji}</span>
              </button>
            </Marker>
          )
        })}

        {selectedActivity && (
          <Popup
            latitude={selectedActivity.lat}
            longitude={selectedActivity.lng}
            anchor="bottom"
            offset={44}
            closeButton
            closeOnClick
            maxWidth="260px"
            onClose={() => setSelectedId(null)}
          >
            <div className="space-y-1 pr-2">
              <p className="font-display text-sm font-bold text-ink">{selectedActivity.name}</p>
              <p className="text-xs text-ink-soft">
                {CATEGORY_LABELS[selectedActivity.category].emoji}{' '}
                {ageRangeLabel(selectedActivity.age_min, selectedActivity.age_max)}
              </p>
              <p className="text-xs text-ink-soft">
                {priceLabel(selectedActivity.price_min, selectedActivity.price_max)}
              </p>
              <Link
                href={`/activite/${selectedActivity.id}`}
                className={`mt-1 inline-block text-xs font-bold text-brand-ink underline ${FOCUS_RING}`}
              >
                Voir la fiche
              </Link>
            </div>
          </Popup>
        )}
      </Map>

      {/* Aucune activité localisable : la carte reste affichée, le message se superpose */}
      {mappableActivities.length === 0 && (
        <div className="pointer-events-none absolute inset-x-4 top-4 flex justify-center">
          <p className="rounded-full bg-white/95 px-4 py-2 text-center text-sm font-medium text-ink-soft shadow-card">
            Aucune activité à afficher sur la carte
          </p>
        </div>
      )}
    </div>
  )
}
