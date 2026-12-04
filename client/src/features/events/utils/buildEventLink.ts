// Link to an event's detail page, e.g. "/events/6af88c0bdf35456df38b4292"
export function buildEventLink(eventId: string): string {
  return '/events/' + encodeURIComponent(eventId)
}
