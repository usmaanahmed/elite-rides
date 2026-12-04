import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { PublicStation } from '../../types/station'
import { buildAllRoutesLink } from '../../utils/buildStationRouteLink'
import { StationBadges } from './StationBadges'
import { StationRouteGrid } from './StationRouteGrid'

type StationRoutesBrowserProps = {
  stations: PublicStation[]
  // The station that is open first ('' = the first station of the list)
  initialStationId: string
  // true = home page: only 2 rows of cards and a "View all routes" link. false = every route.
  limitToTwoRows: boolean
}

// Finds a station by its id. Gives the first station when there is no station with this id.
function pickStation(stations: PublicStation[], stationId: string): PublicStation {
  const foundStation = stations.find((station) => station.id === stationId)
  if (foundStation) {
    return foundStation
  }
  return stations[0]
}

// Station badges on top. The routes of the chosen station are shown below them.
// Needs at least one station in the list.
export function StationRoutesBrowser({ stations, initialStationId, limitToTwoRows }: StationRoutesBrowserProps) {
  const [selectedStationId, setSelectedStationId] = useState(initialStationId)
  const selectedStation = pickStation(stations, selectedStationId)

  // "View all" is only useful when some cards are left out of the first 2 rows
  const showViewAll = limitToTwoRows && selectedStation.routes.length > 2

  return (
    <div>
      <StationBadges stations={stations} selectedStationId={selectedStation.id} onSelect={setSelectedStationId} />

      <div className="mt-8">
        <StationRouteGrid station={selectedStation} limitToTwoRows={limitToTwoRows} />
      </div>

      {showViewAll && (
        <div className="mt-8 flex justify-center">
          <Link
            to={buildAllRoutesLink(selectedStation.id)}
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
