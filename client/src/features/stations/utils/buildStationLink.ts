// Link to a station's detail page, e.g. "/stations/6af88c0bdf35456df38b4292"
export function buildStationLink(stationId: string): string {
  return '/stations/' + encodeURIComponent(stationId)
}
