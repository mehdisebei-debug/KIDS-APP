import { NextResponse, type NextRequest } from 'next/server'
import { getActivities } from '@/lib/data/activities'
import { CATEGORY_LABELS, type Category } from '@/lib/types/activity'

// Route Handler Next.js : point d'entrée HTTP appelé par le hook useActivities (navigateur).
// La requête Supabase reste ainsi côté serveur.
export const dynamic = 'force-dynamic' // données fraîches à chaque appel

// Nombre positif lu dans l'URL, ou la valeur de repli s'il est absent ou invalide
function parseNumber<T>(value: string | null, fallback: T): number | T {
  if (value === null || value.trim() === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function parseCategory(value: string | null): Category | null {
  return value !== null && Object.hasOwn(CATEGORY_LABELS, value) ? (value as Category) : null
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams

  const { activities, error } = await getActivities({
    category: parseCategory(params.get('category')),
    // En années entières, comme dans l'UI (la base attend un nombre entier de mois)
    age_min: Math.floor(parseNumber(params.get('age_min'), 0)),
    age_max: Math.ceil(parseNumber(params.get('age_max'), 6)),
    price_max: parseNumber(params.get('price_max'), null),
    search_query: params.get('search') ?? '',
  })

  if (error) {
    // Détail technique dans les logs serveur uniquement
    console.error('Lecture des activités impossible :', error)
    return NextResponse.json({ error: 'Activités indisponibles' }, { status: 503 })
  }
  return NextResponse.json({ activities })
}
