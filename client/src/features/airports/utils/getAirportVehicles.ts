import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'
import type { PublicAirport } from '../types/airport'

// Every vehicle of every route of an airport in one list (used to find the lowest price)
export function getAirportVehicles(airport: PublicAirport): FixedPriceVehicle[] {
  const vehicles: FixedPriceVehicle[] = []
  for (const route of airport.routes) {
    for (const vehicle of route.vehicles) {
      vehicles.push(vehicle)
    }
  }
  return vehicles
}
