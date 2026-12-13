import type { ReactNode } from 'react'

type SitemapSectionProps = {
  title: string
  // true while the data is still loading
  isPending: boolean
  // true when there is nothing to show (the section is then hidden)
  isEmpty: boolean
  children: ReactNode
}

// One titled block of the sitemap page, e.g. "Airports".
// Shows a small loading text first, and hides itself when it has no links.
export function SitemapSection({ title, isPending, isEmpty, children }: SitemapSectionProps) {
  if (!isPending && isEmpty) {
    return null
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">{title}</h2>
      <div className="mt-5">
        {isPending && <p className="text-sm text-white/45">Loading…</p>}
        {!isPending && children}
      </div>
    </section>
  )
}
