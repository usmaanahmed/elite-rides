import { getFileUrl } from '../../../shared/api/apiUrl'
import { usePublicPartners } from '../hooks/usePublicPartners'
import type { PublicPartner } from '../types/partner'

// "Partner With Us" section on the home page: a grid of partner logos with their names.
// The partners come from the server: the ones the office manages on the admin panel's "Partners" page.
// The section stays hidden while loading, on error and when there are no partners, so the page has no empty gap.
export function PartnersSection() {
  const partnersQuery = usePublicPartners()

  if (partnersQuery.isPending || partnersQuery.isError) {
    return null
  }
  if (partnersQuery.data.length === 0) {
    return null
  }

  // Repeat the partners until one set is wide enough to fill the screen (at least 8 cards),
  // then put that set twice in a row so the slider can loop without a gap.
  const oneSet: PublicPartner[] = []
  while (oneSet.length < 8) {
    for (const partner of partnersQuery.data) {
      oneSet.push(partner)
    }
  }
  const sliderPartners = [...oneSet, ...oneSet]

  return (
    <section
      id="partners"
      aria-labelledby="partners-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
            <span className="h-px w-8 bg-accent" />
            Our partners
            <span className="h-px w-8 bg-accent" />
          </p>
          <h2
            id="partners-heading"
            className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
          >
            Partner with us.
          </h2>
        </div>

      </div>

      {/* Auto slider: the row moves right to left and pauses when the mouse is over it */}
      <div className="group mt-14 overflow-hidden">
        <ul className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]">
          {sliderPartners.map((partner, index) => (
            <li
              key={`${partner.id}-${index}`}
              className="flex w-48 shrink-0 flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 sm:w-56"
            >
              <img
                src={getFileUrl(partner.logoUrl)}
                alt={partner.name}
                loading="lazy"
                className="h-20 w-full object-contain"
              />
              <p className="text-center text-sm font-semibold text-white">{partner.name}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
