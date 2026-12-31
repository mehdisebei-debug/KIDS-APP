import EmptyState from '@/components/ui/EmptyState'

// Aucune activité publiée (≠ filtres trop stricts) : on oriente vers les événements de l'accueil
export default function NoActivityYet() {
  return (
    <EmptyState
      emoji="🌱"
      title="Aucune activité pour l'instant"
      hint="De nouvelles sorties arrivent bientôt. En attendant, découvre les événements."
      action={{ label: 'Voir les événements à venir', href: '/' }}
    />
  )
}
