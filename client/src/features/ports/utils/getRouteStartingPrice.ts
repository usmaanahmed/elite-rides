import type { PublicPortRoute } from '../types/port'

// The price of the cheapest vehicle on a route (0 when no vehicle has a price yet)
export function getRouteStartingPrice(route: PublicPortRoute): number {
  let lowestPrice = 0
  for (const vehicle of route.vehicles) {
    if (lowestPrice === 0 || vehicle.price < lowestPrice) {
      lowestPrice = vehicle.price
    }
  }
  return lowestPrice
}
