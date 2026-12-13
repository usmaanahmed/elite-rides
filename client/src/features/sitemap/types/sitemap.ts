import type { NavLink } from '../../../shared/types/navigation'

// One airport / station / port / city on the sitemap page, with the links of all its routes
export type SitemapGroup = {
  // e.g. "Heathrow Airport"
  label: string
  // Link of the place itself, e.g. "/airports/123"
  href: string
  // Its routes, e.g. [{ label: 'Heathrow to Central London', href: '/airport-routes/456' }]
  links: NavLink[]
}

// The few fields every airport, station, port and city has (used to build its group)
export type SitemapPlace = {
  id: string
  name: string
  routes: { id: string; name: string }[]
}
