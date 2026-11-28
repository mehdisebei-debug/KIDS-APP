'use client'

import { Suspense, type ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'

interface WithQueryStringProps {
  // Reçoit la query string courante, préfixée de « ? » (ex. « ?categorie=PARC »), ou « » si vide
  children: (query: string) => ReactNode
}

interface QueryStringReaderProps {
  children: (query: string) => ReactNode
}

// Lit les paramètres de l'URL courante et les transmet au rendu enfant.
function QueryStringReader({ children }: QueryStringReaderProps) {
  // Spécificité Next.js : `useSearchParams()` (next/navigation) renvoie les paramètres de
  // l'URL (?categorie=PARC…) et se met à jour à chaque navigation, sans rechargement.
  const searchParams = useSearchParams()
  const query = searchParams.toString()
  return <>{children(query ? `?${query}` : '')}</>
}

// Transmet la query string courante aux liens d'onglets (Carte ↔ Explorer) pour conserver
// les filtres d'un onglet à l'autre (specs/002-integration-design-figma/contracts/routes.md).
//
// Spécificité Next.js : au build, les pages sont pré-rendues en HTML sans connaître l'URL
// réelle du visiteur. Un composant qui appelle `useSearchParams()` DOIT donc être entouré
// d'une frontière `<Suspense>` : Next pré-rend le `fallback` (ici les mêmes liens, sans
// paramètres), puis le navigateur le remplace par la version avec la query string.
// Sans cette frontière, le build échoue ou toute la page bascule en rendu côté client.
export default function WithQueryString({ children }: WithQueryStringProps) {
  return (
    <Suspense fallback={children('')}>
      <QueryStringReader>{children}</QueryStringReader>
    </Suspense>
  )
}
