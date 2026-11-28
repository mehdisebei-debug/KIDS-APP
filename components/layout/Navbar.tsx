'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { TABS } from '@/lib/types/ui'
import { FOCUS_RING } from '@/lib/utils/styles'
import WithQueryString from '@/components/layout/WithQueryString'

// Seuls les onglets disponibles (Carte, Explorer) ; Favoris et Profil arrivent au lot 3
const ENABLED_TABS = TABS.filter((tab) => tab.enabled)

// En-tête « KidMap Paris » de toutes les pages publiques.
// Cloche de notifications et avatar volontairement absents jusqu'au lot 3 (connexion parent).
export default function Navbar() {
  // Spécificité Next.js : `usePathname()` (next/navigation) renvoie le chemin courant
  // (« /carte », « /liste »…) sans la query string ; il exige un Client Component ('use client').
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-20 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className={`flex min-h-11 items-center gap-3 rounded-tile ${FOCUS_RING}`}>
          {/* Pastille logo corail */}
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-tile bg-brand text-xl"
          >
            🗺️
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-extrabold text-ink">KidMap Paris</span>
            <span className="text-xs text-muted">Île-de-France</span>
          </span>
        </Link>

        {/* Onglets desktop (≥ md) — sur mobile, c'est la BottomNav qui prend le relais */}
        <nav aria-label="Navigation principale" className="hidden gap-1 md:flex">
          <WithQueryString>
            {(query) =>
              ENABLED_TABS.map((tab) => {
                const active = pathname.startsWith(tab.href)
                return (
                  <Link
                    key={tab.id}
                    href={`${tab.href}${query}`}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-display text-sm font-bold transition-colors ${FOCUS_RING} ${
                      active ? 'bg-brand-tint text-brand-ink' : 'text-ink-soft hover:bg-surface'
                    }`}
                  >
                    <span aria-hidden="true">{tab.emoji}</span>
                    {tab.label}
                  </Link>
                )
              })
            }
          </WithQueryString>
        </nav>
      </div>
    </header>
  )
}
