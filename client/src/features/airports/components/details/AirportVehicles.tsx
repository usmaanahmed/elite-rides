import { FixedPriceVehicleList } from '../../../fixedPrice/components/FixedPriceVehicleList'
import type { PublicAirport } from '../../types/airport'
import { buildAirportLink } from '../../utils/buildAirportLink'

type AirportVehiclesProps = {
  airport: PublicAirport
}

// All the vehicles offered at this airport with their fixed prices (see FixedPriceVehicleList)
export function AirportVehicles({ airport }: AirportVehiclesProps) {
  return (
    <FixedPriceVehicleList
      sourceType="airport"
      sourceId={airport.id}
      sourceName={airport.name}
      backLink={buildAirportLink(airport.id)}
      vehicles={airport.vehicles}
    />
  )
}
