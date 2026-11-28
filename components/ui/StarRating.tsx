interface StarRatingProps {
  rating: number // note sur 5
  count?: number // nombre d'avis
}

// Formatte une note à la française : 4.7 → « 4,7 »
function formatRating(rating: number): string {
  return rating.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

// Note en étoiles : 5 étoiles arrondies au demi, valeur lisible par les lecteurs d'écran
export default function StarRating({ rating, count }: StarRatingProps) {
  const safeRating = Math.min(5, Math.max(0, rating))
  // Arrondi au demi : 4,3 → 4,5 ; 4,2 → 4
  const rounded = Math.round(safeRating * 2) / 2
  const formatted = formatRating(safeRating)

  return (
    <span
      role="img"
      aria-label={`Note ${formatted} sur 5${count !== undefined ? `, ${count} avis` : ''}`}
      className="inline-flex items-center gap-1 text-sm"
    >
      <span className="inline-flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((position) => {
          const fill = rounded >= position ? 'full' : rounded >= position - 0.5 ? 'half' : 'empty'
          return (
            <span key={position} className="relative inline-block leading-none text-line">
              ★
              {fill !== 'empty' && (
                <span
                  className={`absolute inset-y-0 left-0 overflow-hidden text-star ${
                    fill === 'half' ? 'w-1/2' : 'w-full'
                  }`}
                >
                  ★
                </span>
              )}
            </span>
          )
        })}
      </span>
      <span className="font-medium text-ink" aria-hidden="true">
        {formatted}
      </span>
      {count !== undefined && (
        <span className="text-muted" aria-hidden="true">
          ({count})
        </span>
      )}
    </span>
  )
}
