'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { TABS } from '@/lib/types/ui'
import { FOCUS_RING } from '@/lib/utils/styles'
import WithQueryString from '@/components/layout/WithQueryString'

// Seuls les onglets disponibles (Carte, Explorer) ; Favoris et Profil arrivent au lot 3
const ENABLED_TABS = TABS.filter((tab) => tab.enabled)

// Barre d'onglets mobile fixée en bas de l'écran — masquée à partir de md (onglets dans l'en-tête).
// Les onglets transmettent la query string : /carte?categorie=PARC → /liste?categorie=PARC.
export default function BottomNav() {
  // Spécificité Next.js : `usePathname()` renvoie le chemin courant sans la query string.
  // `startsWith` garde l'onglet actif sur d'éventuelles sous-pages (/liste/…).
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 rounded-t-sheet bg-white pb-[env(safe-area-inset-bottom)] shadow-raised md:hidden"
    >
      <div className="mx-auto flex max-w-md">
        <WithQueryString>
          {(query) =>
            ENABLED_TABS.map((tab) => {
              const active = pathname.startsWith(tab.href)
              return (
                <Link
                  key={tab.id}
                  href={`${tab.href}${query}`}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-sheet py-1.5 font-display text-xs font-bold ${FOCUS_RING} ${
                    active ? 'text-brand-ink' : 'text-muted'
                  }`}
                >
                  {/* Pastille rosée derrière l'emoji de l'onglet actif */}
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-12 items-center justify-center rounded-full text-lg ${
                      active ? 'bg-brand-tint' : ''
                    }`}
                  >
                    {tab.emoji}
                  </span>
                  {tab.label}
                </Link>
              )
            })
          }
        </WithQueryString>
      </div>
    </nav>
  )
}
