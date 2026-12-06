import type { PublicCityRoute } from '../types/city'

// The lowest price of the vehicles on the route (0 when no vehicle has a price)
export function getRouteStartingPrice(route: PublicCityRoute): number {
  let lowestPrice = 0
  for (const vehicle of route.vehicles) {
    if (lowestPrice === 0 || vehicle.price < lowestPrice) {
      lowestPrice = vehicle.price
    }
  }
  return lowestPrice
}
