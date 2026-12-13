import type { LucideIcon } from 'lucide-react'

type CardEmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  className?: string
}

// Shown inside a dashboard card when there is nothing to draw yet, e.g. no bookings in the period
export function CardEmptyState({ icon: Icon, title, description, className = '' }: CardEmptyStateProps) {
  return (
    <div
      className={`flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line px-4 py-8 text-center ${className}`}
    >
      <span className="grid size-10 place-items-center rounded-xl bg-surface-muted text-muted ring-1 ring-line">
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">{description}</p>}
    </div>
  )
}
