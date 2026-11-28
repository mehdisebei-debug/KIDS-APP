import type { Config } from "tailwindcss";

// Jetons de design « KidMap Paris » (specs/002-integration-design-figma/data-model.md §1).
// Tous les composants doivent passer par ces jetons plutôt que par des couleurs en dur.
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    // CATEGORY_STYLES (classes Tailwind écrites en entier) vit dans lib/types
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Corail : fond de bouton principal (texte blanc gras ≥ 18,7 px), icône active
        brand: {
          DEFAULT: "#FF5533",
          soft: "#FF8566", // survol / pressé
          tint: "#FFF1ED", // fond de puce active
          ink: "#C8331A", // texte corail (variante AA pour les petits textes)
        },
        accent: "#4A90E2", // « me localiser », point de position
        star: "#FFBA08", // étoiles
        ink: {
          DEFAULT: "#1C1B22", // texte principal
          soft: "#4A4554", // texte secondaire
        },
        muted: "#757080", // texte tertiaire (remplace #8A8090 de la maquette, AA)
        cream: "#FAFAF5", // fond de page
        surface: "#F4F0EB", // placeholder image, puces inactives
        line: "#E8E2DA", // bordures
      },
      fontFamily: {
        // Variables CSS posées par next/font dans app/layout.tsx
        display: ["var(--font-display)", "sans-serif"], // Nunito 700/800
        body: ["var(--font-body)", "sans-serif"], // DM Sans 400/500/700
      },
      borderRadius: {
        card: "20px",
        tile: "14px",
        sheet: "24px",
      },
      boxShadow: {
        card: "0 2px 10px rgba(0,0,0,.06)",
        raised: "0 8px 24px rgba(0,0,0,.10)",
      },
    },
  },
  plugins: [],
};
export default config;
