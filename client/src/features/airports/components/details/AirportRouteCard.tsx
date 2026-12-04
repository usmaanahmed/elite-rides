import { FixedPriceVehicleList } from '../../../fixedPrice/components/FixedPriceVehicleList'
import type { PublicAirport, PublicAirportRoute } from '../../types/airport'
import { buildAirportLink } from '../../utils/buildAirportLink'
import { AirportRouteMap } from './AirportRouteMap'

type AirportRouteCardProps = {
  airport: PublicAirport
  route: PublicAirportRoute
}

// One route of the airport: its name, description, the map with the address,
// and the vehicles with their fixed prices on this route
export function AirportRouteCard({ airport, route }: AirportRouteCardProps) {
  const headingId = 'airport-route-' + route.id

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

      <AirportRouteMap routeName={route.name} address={route.address} />

      <FixedPriceVehicleList
        sourceType="airportRoute"
        sourceId={route.id}
        sourceName={route.name}
        backLink={buildAirportLink(airport.id)}
        vehicles={route.vehicles}
        fixedPickup={airport.name}
        pickupArea={airport.address}
        dropoffArea={route.address}
        sectionId={'fixed-price-vehicles-' + route.id}
      />
    </article>
  )
}
