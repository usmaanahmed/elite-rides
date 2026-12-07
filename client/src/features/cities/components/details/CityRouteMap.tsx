import { ArrowUpRight } from 'lucide-react'
import { buildDirectionsEmbedLink, buildDirectionsLink } from '../../utils/buildDirectionsLinks'

type CityRouteMapProps = {
  routeName: string
  // Pickup = the city, drop-off = the route's address
  pickupAddress: string
  dropoffAddress: string
}

// A Google map of the trip from pickup to drop-off, with both addresses underneath
// and an "Open in Google Maps" link. The map is turned dark with a CSS filter to match the website.
export function CityRouteMap({ routeName, pickupAddress, dropoffAddress }: CityRouteMapProps) {
  return (
    <div className="overflow-hidden rounded-[28px] bg-night-raised ring-1 ring-white/10">
      <div className="relative aspect-4/3 sm:aspect-16/8">
        <iframe
          title={`Map of ${routeName}`}
          src={buildDirectionsEmbedLink(pickupAddress, dropoffAddress)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.55)_brightness(0.95)]"
        />
        {/* Soft fade into the address area below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-night-raised to-transparent"
        />
      </div>

      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full bg-accent" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Pick up</p>
              <p className="mt-1 text-sm font-medium text-white">{pickupAddress}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full bg-white" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Drop off</p>
              <p className="mt-1 text-sm font-medium text-white">{dropoffAddress}</p>
            </div>
          </div>
        </div>

        <a
          href={buildDirectionsLink(pickupAddress, dropoffAddress)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-accent-bright transition-colors hover:text-white"
        >
          Open in Google Maps
          <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={2} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
