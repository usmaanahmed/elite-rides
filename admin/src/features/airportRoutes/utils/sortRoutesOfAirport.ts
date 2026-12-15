import type { AirportRoute } from '../types/airportRoute'

// Puts one airport's routes in the order of routeIds. Routes of other airports stay as they are.
export function sortRoutesOfAirport(routes: AirportRoute[], airportId: string, routeIds: string[]): AirportRoute[] {
  const otherRoutes: AirportRoute[] = []
  for (const route of routes) {
    if (route.airportId !== airportId) {
      otherRoutes.push(route)
    }
  }

  const sortedRoutes: AirportRoute[] = []
  for (const routeId of routeIds) {
    const route = routes.find((item) => item.id === routeId)
    if (route) {
      sortedRoutes.push(route)
    }
  }

  return [...otherRoutes, ...sortedRoutes]
}
