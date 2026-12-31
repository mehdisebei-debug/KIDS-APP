'use client'

import type { Activity } from '@/lib/types/activity'
import ActivityCard from '@/components/activity/ActivityCard'
import NoActivityYet from '@/components/activity/NoActivityYet'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'

interface ActivityListProps {
  activities: Activity[]
  loading: boolean
  error: string | null
  hasActiveFilters: boolean
}

export default function ActivityList({ activities, loading, error, hasActiveFilters }: ActivityListProps) {
  // État chargement : squelettes de cartes
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl bg-surface" />
        ))}
      </div>
    )
  }

  // État erreur
  if (error) {
    return <ErrorState message="Impossible de charger les activités pour le moment." />
  }

  // État vide
  if (activities.length === 0) {
    if (!hasActiveFilters) return <NoActivityYet />
    return <EmptyState emoji="🔍" title="Aucune activité trouvée" hint="Essaie d'élargir tes filtres." />
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {activities.map((activity) => (
        <ActivityCard key={activity.id} activity={activity} />
      ))}
    </div>
  )
}
