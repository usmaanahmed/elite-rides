import type { ReactNode } from 'react'

type SupplierFormSectionProps = {
  title: string
  // Small grey text under the title (optional)
  description?: string
  children: ReactNode
}

// A titled block of the supplier form (e.g. "Management")
export function SupplierFormSection({ title, description = '', children }: SupplierFormSectionProps) {
  return (
    <section className="border-t border-white/10 pt-6 first:border-t-0 first:pt-0">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {description !== '' && <p className="mt-1 text-sm text-white/70">{description}</p>}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}
