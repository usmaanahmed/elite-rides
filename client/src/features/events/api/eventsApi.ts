import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicEvent } from '../types/event'

// Loads the events for the home page carousel
export async function getPublicEvents(): Promise<PublicEvent[]> {
  const response = await fetch(`${API_URL}/public/events`)
  return (await readJsonResponse(response)) as PublicEvent[]
}

// Loads one event for its detail page
export async function getPublicEventById(eventId: string): Promise<PublicEvent> {
  const response = await fetch(`${API_URL}/public/events/${encodeURIComponent(eventId)}`)
  return (await readJsonResponse(response)) as PublicEvent
}
