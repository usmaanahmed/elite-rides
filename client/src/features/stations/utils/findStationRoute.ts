import type { PublicStation, PublicStationRoute } from '../types/station'

// A route together with the station it belongs to
export type FoundStationRoute = {
  station: PublicStation
  route: PublicStationRoute
}

// Looks for a route in all stations. Gives null when there is no route with this id.
export function findStationRoute(stations: PublicStation[], routeId: string): FoundStationRoute | null {
  for (const station of stations) {
    for (const route of station.routes) {
      if (route.id === routeId) {
        return { station: station, route: route }
      }
    }
  }
  return null
}
