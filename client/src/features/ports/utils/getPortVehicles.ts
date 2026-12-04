import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'
import type { PublicPort } from '../types/port'

// Every vehicle of every route of a port in one list (used to find the lowest price)
export function getPortVehicles(port: PublicPort): FixedPriceVehicle[] {
  const vehicles: FixedPriceVehicle[] = []
  for (const route of port.routes) {
    for (const vehicle of route.vehicles) {
      vehicles.push(vehicle)
    }
  }
  return vehicles
}
