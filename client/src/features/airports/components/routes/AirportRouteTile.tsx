import { ArrowRight, Route } from 'lucide-react'
import { Link } from 'react-router'
import { getFileUrl } from '../../../../shared/api/apiUrl'
import { formatMoney } from '../../../../shared/utils/formatMoney'
import type { PublicAirportRoute } from '../../types/airport'
import { buildAirportRouteLink } from '../../utils/buildAirportRouteLink'
import { getRouteStartingPrice } from '../../utils/getRouteStartingPrice'

type AirportRouteTileProps = {
  route: PublicAirportRoute
  // Name of the airport the route belongs to (small label on the card)
  airportName: string
}

// One route as a card: its first photo, the route name and "Starting from £xx" (the cheapest vehicle).
// The whole card is one link to the route page (the link stretches over the card with `after:absolute after:inset-0`).
export function AirportRouteTile({ route, airportName }: AirportRouteTileProps) {
  const startingPrice = getRouteStartingPrice(route)

  return (
    <article className="group relative isolate flex aspect-4/3 flex-col overflow-hidden rounded-3xl bg-night-raised shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(252,98,3,0.45)] hover:ring-white/25 has-focus-visible:ring-2 has-focus-visible:ring-accent">
      {route.imageUrls.length > 0 ? (
        <img
          src={getFileUrl(route.imageUrls[0])}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-1200 ease-out group-hover:scale-105"
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night-raised">
          <div className="map-grid absolute inset-0" />
          <Route
            className="absolute left-1/2 top-[40%] size-20 -translate-x-1/2 -translate-y-1/2 text-white/12"
            strokeWidth={1}
          />
        </div>
      )}

      {/* Dark fade from the bottom keeps the white text readable on any photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/55 via-45% to-night/10"
      />

      {/* Top of the card: the airport name */}
      <div className="flex items-start justify-between gap-3 p-4">
        <span className="max-w-[70%] truncate rounded-full bg-night/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15 backdrop-blur-md">
          {airportName}
        </span>
      </div>

      <div className="mt-auto p-4">
        <h3 className="line-clamp-2 text-lg font-semibold leading-tight tracking-tight text-white">{route.name}</h3>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/15 pt-3">
          {startingPrice > 0 ? (
            <p className="text-xs text-white/60">
              Starting from <span className="text-base font-semibold text-white">{formatMoney(startingPrice)}</span>
            </p>
          ) : (
            <span className="text-xs text-white/60">Call for price</span>
          )}
          <Link
            to={buildAirportRouteLink(route.id)}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white/10 pl-4 pr-3 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur-md transition duration-500 after:absolute after:inset-0 after:rounded-3xl group-hover:bg-accent group-hover:ring-accent focus-visible:outline-none"
          >
            View
            <span className="sr-only"> {route.name}</span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 -rotate-45 transition-transform duration-500 group-hover:rotate-0"
              strokeWidth={2}
            />
          </Link>
        </div>
      </div>
    </article>
  )
}
