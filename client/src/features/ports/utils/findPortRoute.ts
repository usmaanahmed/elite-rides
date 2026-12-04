import type { PublicPort, PublicPortRoute } from '../types/port'

// A route together with the port it belongs to
export type FoundPortRoute = {
  port: PublicPort
  route: PublicPortRoute
}

// Looks for a route in all ports. Gives null when there is no route with this id.
export function findPortRoute(ports: PublicPort[], routeId: string): FoundPortRoute | null {
  for (const port of ports) {
    for (const route of port.routes) {
      if (route.id === routeId) {
        return { port: port, route: route }
      }
    }
  }
  return null
}
