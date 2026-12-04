import { useQuery } from '@tanstack/react-query'
import { getPublicEventById, getPublicEvents } from '../api/eventsApi'

// Events change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The events shown in the "Events" carousel of the home page
export function usePublicEvents() {
  return useQuery({
    queryKey: ['public-events'],
    queryFn: getPublicEvents,
    staleTime: FIVE_MINUTES,
  })
}

// One event, for its detail page. A missing event (404) is not retried.
export function usePublicEvent(eventId: string) {
  return useQuery({
    queryKey: ['public-event', eventId],
    queryFn: () => getPublicEventById(eventId),
    enabled: eventId !== '',
    staleTime: FIVE_MINUTES,
    retry: false,
  })
}
