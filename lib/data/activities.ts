// Lecture des activités PUBLIÉES (table `activities`), côté serveur uniquement.
// Toujours avec la clé anon : la RLS limite à la lecture et les brouillons
// (`activities_drafts`) sont inaccessibles.
import type { Activity, ActivityFilters } from '@/lib/types/activity'
import { createPublicServerClient } from '@/lib/supabase/server'
import { normalizeForComparison, yearsToMonths } from '@/lib/utils/format'

interface ActivitiesResult {
  activities: Activity[]
  error: string | null // message technique, à journaliser : ne jamais l'afficher
}

interface ActivityResult {
  activity: Activity | null
  error: string | null
}

const NOT_CONFIGURED = 'Supabase non configuré'
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Recherche texte sans accents ni majuscules, sur le nom, la description et les tags.
// Faite ici plutôt qu'en SQL : le volume est faible (MVP), et PostgREST ne sait pas chercher
// un morceau de mot dans un tableau de tags.
function matchesSearch(activity: Activity, normalizedQuery: string): boolean {
  return [activity.name, activity.description ?? '', ...activity.tags].some((text) =>
    normalizeForComparison(text).includes(normalizedQuery)
  )
}

export async function getActivities(filters: ActivityFilters): Promise<ActivitiesResult> {
  const supabase = createPublicServerClient()
  if (!supabase) return { activities: [], error: NOT_CONFIGURED }

  // Chevauchement des tranches d'âge. Seule conversion années (UI) → mois (base).
  let request = supabase
    .from('activities')
    .select('*')
    .gte('age_max', yearsToMonths(filters.age_min))
    .lte('age_min', yearsToMonths(filters.age_max))

  if (filters.category) request = request.eq('category', filters.category)
  if (filters.price_max !== null) request = request.lte('price_min', filters.price_max)

  const { data, error } = await request.order('created_at', { ascending: false })
  if (error) return { activities: [], error: error.message }

  const activities = (data ?? []) as Activity[]
  const query = normalizeForComparison(filters.search_query)
  return {
    activities: query ? activities.filter((activity) => matchesSearch(activity, query)) : activities,
    error: null,
  }
}

// Mise en avant sur l'accueil : les mieux notées, puis les plus récentes
export async function getFeaturedActivities(limit: number): Promise<ActivitiesResult> {
  const supabase = createPublicServerClient()
  if (!supabase) return { activities: [], error: NOT_CONFIGURED }

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .order('avg_rating', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) return { activities: [], error: error.message }
  return { activities: (data ?? []) as Activity[], error: null }
}

// `activity` vaut null SANS erreur si l'id est inconnu ou mal formé (→ page « introuvable »)
export async function getActivityById(id: string): Promise<ActivityResult> {
  // Postgres renverrait une erreur de syntaxe pour un id qui n'est pas un UUID
  if (!UUID_PATTERN.test(id)) return { activity: null, error: null }

  const supabase = createPublicServerClient()
  if (!supabase) return { activity: null, error: NOT_CONFIGURED }

  const { data, error } = await supabase.from('activities').select('*').eq('id', id).maybeSingle()

  if (error) return { activity: null, error: error.message }
  return { activity: (data as Activity | null) ?? null, error: null }
}
