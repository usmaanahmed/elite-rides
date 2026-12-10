import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type BookingSectionProps = {
  title: string
  icon: LucideIcon
  children: ReactNode
}

// A bordered card with a small icon and title. Each part of the booking modal sits in one.
export function BookingSection({ title, icon: Icon, children }: BookingSectionProps) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        <span className="grid size-6 place-items-center rounded-lg bg-accent-soft text-accent">
          <Icon className="size-3.5" strokeWidth={2} />
        </span>
        {title}
      </h3>
      {children}
    </section>
  )
}
