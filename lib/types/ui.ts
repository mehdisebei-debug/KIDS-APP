// Types d'interface partagés (navigation)

export type TabId = 'carte' | 'explorer' | 'favoris' | 'profil'

export interface TabItem {
  id: TabId
  href: string
  label: string
  emoji: string
  enabled: boolean // false : onglet prévu mais masqué tant que la fonctionnalité n'existe pas
}

// Onglets de la BottomNav. Favoris et Profil arrivent avec l'authentification parent (lot 3).
export const TABS: TabItem[] = [
  { id: 'carte', href: '/carte', label: 'Carte', emoji: '🗺️', enabled: true },
  { id: 'explorer', href: '/liste', label: 'Explorer', emoji: '🔍', enabled: true },
  { id: 'favoris', href: '/favoris', label: 'Favoris', emoji: '❤️', enabled: false },
  { id: 'profil', href: '/profil', label: 'Profil', emoji: '👤', enabled: false },
]
