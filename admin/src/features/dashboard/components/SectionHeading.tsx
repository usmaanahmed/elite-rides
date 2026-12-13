import type { ReactNode } from 'react'

type SectionHeadingProps = {
  title: string
  description?: string
  // Controls on the right that change this section, e.g. the date range picker
  actions?: ReactNode
  className?: string
}

// The heading above a group of dashboard cards, e.g. "Performance"
export function SectionHeading({ title, description, actions, className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between ${className}`}>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}
