export type Category =
  | 'PARC'
  | 'SPECTACLE'
  | 'ATELIER'
  | 'AIRE_JEUX'
  | 'RESTAURANT'
  | 'EVENEMENT'

// Activité publiée : reflète les colonnes de la table `activities`
// (scripts/sql/create-activities-tables.sql)
export interface Activity {
  id: string
  name: string
  description: string | null
  category: Category
  age_min: number // en mois (ex: 0, 6, 12, 24, 36...)
  age_max: number // en mois
  price_min: number
  price_max: number
  lat: number
  lng: number
  address: string
  city: string | null
  postal_code: string | null
  venue_name: string | null
  opening_hours: Record<string, string>
  date_start: string | null // activités ponctuelles uniquement
  date_end: string | null
  tags: string[]
  images: string[]
  avg_rating: number // 0 tant qu'il n'y a aucun avis (reviews_count = 0)
  reviews_count: number
  verified: boolean
  source: string
  source_url: string | null
  created_at: string
}

export interface FilterState {
  category: Category | null
  age_min: number // en années (pour l'UI)
  age_max: number
  distance_km: number
  price_max: number | null
  search_query: string
}

// Filtres réellement appliqués en base (la distance attend la fonction get_nearby_activities)
export type ActivityFilters = Omit<FilterState, 'distance_km'>

// Libellés et emojis affichés dans l'UI pour chaque catégorie
export const CATEGORY_LABELS: Record<Category, { label: string; emoji: string }> = {
  PARC: { label: 'Parcs & loisirs', emoji: '🌳' },
  SPECTACLE: { label: 'Spectacles & théâtre', emoji: '🎭' },
  ATELIER: { label: 'Ateliers & créatifs', emoji: '🎨' },
  AIRE_JEUX: { label: 'Aires de jeux', emoji: '🛝' },
  RESTAURANT: { label: 'Restaurants family-friendly', emoji: '🍽️' },
  EVENEMENT: { label: 'Événements', emoji: '🎪' },
}

// Style visuel propre à chaque catégorie (specs/002-integration-design-figma/data-model.md §2).
// Les classes Tailwind sont écrites EN ENTIER : Tailwind ne détecte pas les classes
// construites dynamiquement (ex. `bg-${color}`), elles seraient absentes du CSS final.
export interface CategoryStyle {
  solid: string // fond plein (marqueur de carte)
  bg: string // fond clair (badge, puce active teintée)
  text: string // couleur de texte, contraste AA sur `bg`
}

export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  PARC: { solid: 'bg-[#2A9D5C]', bg: 'bg-[#E8F7EF]', text: 'text-[#1F7A47]' },
  SPECTACLE: { solid: 'bg-[#BB2D6E]', bg: 'bg-[#FAEDF4]', text: 'text-[#BB2D6E]' },
  ATELIER: { solid: 'bg-[#D4621A]', bg: 'bg-[#FDF0E6]', text: 'text-[#B4501A]' },
  AIRE_JEUX: { solid: 'bg-[#1A7FC1]', bg: 'bg-[#E5F3FB]', text: 'text-[#146AA3]' },
  RESTAURANT: { solid: 'bg-[#9B5C1A]', bg: 'bg-[#FDF2E9]', text: 'text-[#9B5C1A]' },
  EVENEMENT: { solid: 'bg-[#6B4FBB]', bg: 'bg-[#F0ECF9]', text: 'text-[#6B4FBB]' },
}
