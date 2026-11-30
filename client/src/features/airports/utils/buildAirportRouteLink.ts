// Link to a route's detail page, e.g. "/airport-routes/6af88c0bdf35456df38b4292"
export function buildAirportRouteLink(routeId: string): string {
  return '/airport-routes/' + encodeURIComponent(routeId)
}

// Link to the "all routes" page. With an airport id it opens with that airport already chosen.
export function buildAllRoutesLink(airportId: string): string {
  if (airportId === '') {
    return '/airport-routes'
  }
  return '/airport-routes?airport=' + encodeURIComponent(airportId)
}
