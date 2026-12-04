// Link to a route's detail page, e.g. "/port-routes/6af88c0bdf35456df38b4292"
export function buildPortRouteLink(routeId: string): string {
  return '/port-routes/' + encodeURIComponent(routeId)
}

// Link to the "all routes" page. With a port id it opens with that port already chosen.
export function buildAllRoutesLink(portId: string): string {
  if (portId === '') {
    return '/port-routes'
  }
  return '/port-routes?port=' + encodeURIComponent(portId)
}
