import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'
import type { PublicStation } from '../types/station'

// Every vehicle of every route of a station in one list (used to find the lowest price)
export function getStationVehicles(station: PublicStation): FixedPriceVehicle[] {
  const vehicles: FixedPriceVehicle[] = []
  for (const route of station.routes) {
    for (const vehicle of route.vehicles) {
      vehicles.push(vehicle)
    }
  }
  return vehicles
}
