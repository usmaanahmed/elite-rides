import type { NavLink } from '../../../shared/types/navigation'
import type { SitemapGroup, SitemapPlace } from '../types/sitemap'

// Turns airports (or stations, ports, cities) into sitemap groups: the place's link + a link for each route.
// buildPlaceLink and buildRouteLink are the feature's own link builders, e.g. buildAirportLink and buildAirportRouteLink.
export function buildSitemapGroups(
  places: SitemapPlace[],
  buildPlaceLink: (placeId: string) => string,
  buildRouteLink: (routeId: string) => string,
): SitemapGroup[] {
  const groups: SitemapGroup[] = []

  for (const place of places) {
    const routeLinks: NavLink[] = []
    for (const route of place.routes) {
      routeLinks.push({ label: route.name, href: buildRouteLink(route.id) })
    }

    groups.push({ label: place.name, href: buildPlaceLink(place.id), links: routeLinks })
  }

  return groups
}
