import { getFileUrl } from '../../../shared/api/apiUrl'
import { usePublicPartners } from '../hooks/usePublicPartners'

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

        <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {partnersQuery.data.map((partner) => (
            <li
              key={partner.id}
              className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <div className="grid h-20 w-full place-items-center rounded-xl bg-white p-3">
                <img
                  src={getFileUrl(partner.logoUrl)}
                  alt={partner.name}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <p className="text-center text-sm font-semibold text-white">{partner.name}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
