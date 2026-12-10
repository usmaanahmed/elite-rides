import { HERO_HIGHLIGHTS } from '../../home/constants/heroContent'

// The same three selling points as the home page (licensed cabs, fixed fares, flight tracking),
// shown under the journey card so the customer feels safe choosing
export function BookingAssurances() {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/2 p-5 backdrop-blur sm:p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">Every ride includes</p>
      <ul className="mt-4 divide-y divide-white/6">
        {HERO_HIGHLIGHTS.map((highlight) => {
          const Icon = highlight.icon

          return (
            <li key={highlight.title} className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-accent/20 to-accent/5 text-accent-bright ring-1 ring-accent/25">
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{highlight.title}</p>
                <p className="text-xs text-white/55">{highlight.description}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
