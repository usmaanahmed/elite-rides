import { FixedPriceVehicleList } from '../../../fixedPrice/components/FixedPriceVehicleList'
import type { PublicStation, PublicStationRoute } from '../../types/station'
import { buildStationLink } from '../../utils/buildStationLink'
import { StationRouteMap } from './StationRouteMap'

type StationRouteCardProps = {
  station: PublicStation
  route: PublicStationRoute
}

// One route of the station: its name, description, the map with the address,
// and the vehicles with their fixed prices on this route
export function StationRouteCard({ station, route }: StationRouteCardProps) {
  const headingId = 'station-route-' + route.id

  return (
    <article aria-labelledby={headingId} className="space-y-8">
      <div>
        <h3 id={headingId} className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {route.name}
        </h3>
        {route.description !== '' && (
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-white/65">{route.description}</p>
        )}
      </div>

      <StationRouteMap routeName={route.name} address={route.address} />

      <FixedPriceVehicleList
        sourceType="stationRoute"
        sourceId={route.id}
        sourceName={route.name}
        backLink={buildStationLink(station.id)}
        vehicles={route.vehicles}
        fixedPickup={station.name}
        pickupArea={station.address}
        dropoffArea={route.address}
        sectionId={'fixed-price-vehicles-' + route.id}
      />
    </article>
  )
}
