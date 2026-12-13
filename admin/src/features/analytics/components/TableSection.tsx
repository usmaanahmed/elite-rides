import type { ReactNode } from 'react'

type TableSectionProps = {
  title: string
  description: string
  // Shown on the right of the title, e.g. a period switch
  action?: ReactNode
  // The table itself
  children: ReactNode
  className?: string
}

// A title row above a DataTable (the table already draws its own card border)
export function TableSection({ title, description, action, children, className = '' }: TableSectionProps) {
  return (
    <section className={`flex min-w-0 flex-col ${className}`}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-1">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
          <p className="mt-0.5 text-xs text-muted">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
