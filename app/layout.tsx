import type { Metadata } from "next";
import { DM_Sans, Nunito } from "next/font/google";
import "./globals.css";

// Spécificité Next.js : `next/font/google` télécharge les polices au moment du build
// et les auto-héberge avec le reste de l'app. Le navigateur du visiteur ne contacte
// donc jamais Google (pas de requête tierce, pas de décalage de mise en page).
// Chaque police expose une variable CSS, reprise par `fontFamily` dans tailwind.config.ts.
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KidMap Paris — Sorties et activités pour les 0-6 ans en Île-de-France",
  description:
    "Trouve les meilleures activités et sorties pour les 0-6 ans en Île-de-France : parcs, spectacles, ateliers, aires de jeux et plus.",
};

// Layout racine : uniquement le socle commun (polices, fond, couleur de texte).
// L'en-tête et la navigation publics sont dans app/(public)/layout.tsx,
// l'admin a sa propre coquille dans app/admin/layout.tsx.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${nunito.variable} ${dmSans.variable}`}>
      <body className="bg-cream font-body text-ink antialiased">{children}</body>
    </html>
  );
}
