import { PagedSlider } from '../../fleet/components/PagedSlider'
import type { PublicEvent } from '../types/event'
import { EventCard } from './EventCard'

type EventsCarouselProps = {
  events: PublicEvent[]
}

// Slider of event cards (see PagedSlider for how it moves)
export function EventsCarousel({ events }: EventsCarouselProps) {
  const cards = events.map((event) => <EventCard key={event.id} event={event} />)

  return <PagedSlider cards={cards} itemName="events" trackId="events-track" label="Our events" />
}
