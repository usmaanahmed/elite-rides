// Link to a port's detail page, e.g. "/ports/6af88c0bdf35456df38b4292"
export function buildPortLink(portId: string): string {
  return '/ports/' + encodeURIComponent(portId)
}
