'use client'

import { useEffect, useState } from 'react'
import type { Activity, FilterState } from '@/lib/types/activity'

interface UseActivitiesResult {
  activities: Activity[]
  loading: boolean
  error: string | null
}

// Pendant la saisie d'une recherche, on attend une courte pause avant d'appeler le serveur
const SEARCH_DELAY_MS = 250

function buildUrl(filters: FilterState): string {
  // Âges envoyés en années : la conversion en mois est faite une seule fois, côté serveur
  const params = new URLSearchParams({
    age_min: String(filters.age_min),
    age_max: String(filters.age_max),
  })
  if (filters.category) params.set('category', filters.category)
  if (filters.price_max !== null) params.set('price_max', String(filters.price_max))
  const search = filters.search_query.trim()
  if (search) params.set('search', search)
  return `/api/activities?${params}`
}

// Activités publiées correspondant aux filtres, lues via /api/activities.
// `filters` doit être une référence stable (state ou constante) : chaque nouvel objet relance l'appel.
export default function useActivities(filters: FilterState): UseActivitiesResult {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Annule l'appel en cours si les filtres changent : une réponse lente et périmée
    // ne peut pas écraser la plus récente
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch(buildUrl(filters), { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const body = (await response.json()) as { activities: Activity[] }
        if (controller.signal.aborted) return
        setActivities(body.activities)
      } catch {
        if (controller.signal.aborted) return
        setActivities([])
        setError('Impossible de charger les activités.')
      }
      setLoading(false)
    }

    setLoading(true)
    setError(null)
    const timer = setTimeout(load, filters.search_query ? SEARCH_DELAY_MS : 0)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [filters])

  return { activities, loading, error }
}
