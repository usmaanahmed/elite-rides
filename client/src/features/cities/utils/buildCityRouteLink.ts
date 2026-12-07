// Link to a city route's detail page, e.g. "/city-routes/6af88c0bdf35456df38b4292"
export function buildCityRouteLink(routeId: string): string {
  return '/city-routes/' + encodeURIComponent(routeId)
}
