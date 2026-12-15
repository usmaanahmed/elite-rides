import type { AirportRoute } from '../types/airportRoute'

// Returns a copy of the list where the route at fromIndex is moved to toIndex
export function moveRoute(routes: AirportRoute[], fromIndex: number, toIndex: number): AirportRoute[] {
  const newRoutes = [...routes]
  const movedRoutes = newRoutes.splice(fromIndex, 1)
  newRoutes.splice(toIndex, 0, movedRoutes[0])
  return newRoutes
}
