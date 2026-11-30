import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { PublicAirport } from '../../types/airport'
import { buildAllRoutesLink } from '../../utils/buildAirportRouteLink'
import { AirportBadges } from './AirportBadges'
import { AirportRouteGrid } from './AirportRouteGrid'

type AirportRoutesBrowserProps = {
  airports: PublicAirport[]
  // The airport that is open first ('' = the first airport of the list)
  initialAirportId: string
  // true = home page: only 2 rows of cards and a "View all routes" link. false = every route.
  limitToTwoRows: boolean
}

// Finds an airport by its id. Gives the first airport when there is no airport with this id.
function pickAirport(airports: PublicAirport[], airportId: string): PublicAirport {
  const foundAirport = airports.find((airport) => airport.id === airportId)
  if (foundAirport) {
    return foundAirport
  }
  return airports[0]
}

// Airport badges on top. The routes of the chosen airport are shown below them.
// Needs at least one airport in the list.
export function AirportRoutesBrowser({ airports, initialAirportId, limitToTwoRows }: AirportRoutesBrowserProps) {
  const [selectedAirportId, setSelectedAirportId] = useState(initialAirportId)
  const selectedAirport = pickAirport(airports, selectedAirportId)

  // "View all" is only useful when some cards are left out of the first 2 rows
  const showViewAll = limitToTwoRows && selectedAirport.routes.length > 2

  return (
    <div>
      <AirportBadges airports={airports} selectedAirportId={selectedAirport.id} onSelect={setSelectedAirportId} />

      <div className="mt-8">
        <AirportRouteGrid airport={selectedAirport} limitToTwoRows={limitToTwoRows} />
      </div>

      {showViewAll && (
        <div className="mt-8 flex justify-center">
          <Link
            to={buildAllRoutesLink(selectedAirport.id)}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold text-white shadow-[0_14px_34px_-12px_rgba(252,98,3,0.7)] transition hover:bg-accent-bright"
          >
            View all routes
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </Link>
        </div>
      )}
    </div>
  )
}
