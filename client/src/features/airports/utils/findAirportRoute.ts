import type { PublicAirport, PublicAirportRoute } from '../types/airport'

// A route together with the airport it belongs to
export type FoundAirportRoute = {
  airport: PublicAirport
  route: PublicAirportRoute
}

// Looks for a route in all airports. Gives null when there is no route with this id.
export function findAirportRoute(airports: PublicAirport[], routeId: string): FoundAirportRoute | null {
  for (const airport of airports) {
    for (const route of airport.routes) {
      if (route.id === routeId) {
        return { airport: airport, route: route }
      }
    }
  }
  return null
}
