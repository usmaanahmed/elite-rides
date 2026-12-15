import type { PortRoute } from '../types/portRoute'

// Returns a copy of the list where the route at fromIndex is moved to toIndex
export function moveRoute(routes: PortRoute[], fromIndex: number, toIndex: number): PortRoute[] {
  const newRoutes = [...routes]
  const movedRoutes = newRoutes.splice(fromIndex, 1)
  newRoutes.splice(toIndex, 0, movedRoutes[0])
  return newRoutes
}
