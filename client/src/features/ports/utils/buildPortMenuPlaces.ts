import type { MenuPlace } from '../../../shared/types/navigation'
import type { PublicPort } from '../types/port'
import { getPortVehicles } from './getPortVehicles'

// Text under the port name in the menus, e.g. "3 routes"
function getRoutesText(routeCount: number): string {
  if (routeCount === 1) {
    return '1 route'
  }
  return routeCount + ' routes'
}

// Turns the ports into the simple shape the header and mobile menus use (undefined while loading)
export function buildPortMenuPlaces(ports: PublicPort[] | undefined): MenuPlace[] | undefined {
  if (!ports) {
    return undefined
  }

  const places: MenuPlace[] = []
  for (const port of ports) {
    places.push({
      id: port.id,
      name: port.name,
      address: getRoutesText(port.routes.length),
      imageUrls: port.imageUrls,
      vehicles: getPortVehicles(port),
    })
  }
  return places
}
