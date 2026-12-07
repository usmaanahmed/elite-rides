import type { PublicCity, PublicCityRoute } from '../types/city'

// A route together with the city it belongs to
export type FoundCityRoute = {
  city: PublicCity
  route: PublicCityRoute
}

// Looks for a route in all cities. Gives null when there is no route with this id.
export function findCityRoute(cities: PublicCity[], routeId: string): FoundCityRoute | null {
  for (const city of cities) {
    for (const route of city.routes) {
      if (route.id === routeId) {
        return { city: city, route: route }
      }
    }
  }
  return null
}
