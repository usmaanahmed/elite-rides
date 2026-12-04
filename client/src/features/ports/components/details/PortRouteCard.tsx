import { FixedPriceVehicleList } from '../../../fixedPrice/components/FixedPriceVehicleList'
import type { PublicPort, PublicPortRoute } from '../../types/port'
import { buildPortLink } from '../../utils/buildPortLink'
import { PortRouteMap } from './PortRouteMap'

type PortRouteCardProps = {
  port: PublicPort
  route: PublicPortRoute
}

// One route of the port: its name, description, the map with the address,
// and the vehicles with their fixed prices on this route
export function PortRouteCard({ port, route }: PortRouteCardProps) {
  const headingId = 'port-route-' + route.id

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

      <PortRouteMap routeName={route.name} address={route.address} />

      <FixedPriceVehicleList
        sourceType="portRoute"
        sourceId={route.id}
        sourceName={route.name}
        backLink={buildPortLink(port.id)}
        vehicles={route.vehicles}
        fixedPickup={port.name}
        pickupArea={port.address}
        dropoffArea={route.address}
        sectionId={'fixed-price-vehicles-' + route.id}
      />
    </article>
  )
}
