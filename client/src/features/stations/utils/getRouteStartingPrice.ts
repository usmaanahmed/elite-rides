import type { PublicStationRoute } from '../types/station'

// The price of the cheapest vehicle on a route (0 when no vehicle has a price yet)
export function getRouteStartingPrice(route: PublicStationRoute): number {
  let lowestPrice = 0
  for (const vehicle of route.vehicles) {
    if (lowestPrice === 0 || vehicle.price < lowestPrice) {
      lowestPrice = vehicle.price
    }
  }
  return lowestPrice
}
