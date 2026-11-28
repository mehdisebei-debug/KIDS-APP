import type { ReactNode } from 'react'
import Navbar from '@/components/layout/Navbar'
import BottomNav from '@/components/layout/BottomNav'

interface PublicLayoutProps {
  children: ReactNode
}

// Spécificité Next.js : un dossier entre parenthèses comme `(public)` est un « groupe de
// routes ». Il n'apparaît pas dans l'URL (app/(public)/carte/page.tsx répond toujours sur
// /carte) mais permet de partager ce layout entre toutes ses pages. Comme app/admin n'est
// pas dans ce groupe, l'espace admin n'affiche ni la Navbar ni la BottomNav publiques.
export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <>
      <Navbar />
      {/* pb-24 : laisse la place à la BottomNav fixée en bas sur mobile */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-4 md:pb-10">{children}</main>
      <BottomNav />
    </>
  )
}
