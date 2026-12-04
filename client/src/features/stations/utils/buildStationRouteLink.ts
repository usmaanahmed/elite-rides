// Link to a route's detail page, e.g. "/station-routes/6af88c0bdf35456df38b4292"
export function buildStationRouteLink(routeId: string): string {
  return '/station-routes/' + encodeURIComponent(routeId)
}

// Link to the "all routes" page. With a station id it opens with that station already chosen.
export function buildAllRoutesLink(stationId: string): string {
  if (stationId === '') {
    return '/station-routes'
  }
  return '/station-routes?station=' + encodeURIComponent(stationId)
}
