import { CATEGORY_LABELS, CATEGORY_STYLES, type Category } from '@/lib/types/activity'

interface CategoryBadgeProps {
  category: Category
  size?: 'sm' | 'md'
}

const SIZE_CLASSES: Record<NonNullable<CategoryBadgeProps['size']>, string> = {
  sm: 'gap-1 px-2.5 py-0.5 text-xs',
  md: 'gap-1.5 px-3 py-1 text-sm',
}

// Badge de catégorie : emoji + libellé, couleurs propres à la catégorie (contraste AA)
export default function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  const { label, emoji } = CATEGORY_LABELS[category]
  const style = CATEGORY_STYLES[category]

  return (
    <span
      className={`inline-flex items-center rounded-full font-display font-bold ${SIZE_CLASSES[size]} ${style.bg} ${style.text}`}
    >
      <span aria-hidden="true">{emoji}</span>
      {label}
    </span>
  )
}
