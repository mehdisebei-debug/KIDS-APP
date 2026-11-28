// Classes Tailwind partagées entre composants.
// Écrites EN ENTIER pour que Tailwind les détecte (lib/** est dans `content`).

// Anneau de focus clavier commun à tous les éléments interactifs (liens, boutons, puces) :
// visible uniquement à la navigation clavier (`focus-visible`), en corail foncé (contraste AA).
export const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink'
