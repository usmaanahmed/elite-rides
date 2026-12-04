import type { PublicAirportRoute } from '../types/airport'

// The most passengers any vehicle on a route can take (0 when the route has no vehicles yet)
export function getRouteMaxPassengers(route: PublicAirportRoute): number {
  let maxPassengers = 0
  for (const vehicle of route.vehicles) {
    if (vehicle.passengerCapacity > maxPassengers) {
      maxPassengers = vehicle.passengerCapacity
    }
  }
  return maxPassengers
}
