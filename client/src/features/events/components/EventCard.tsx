import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { getFileUrl } from '../../../shared/api/apiUrl'
import type { PublicEvent } from '../types/event'
import { buildEventLink } from '../utils/buildEventLink'

type EventCardProps = {
  event: PublicEvent
}

// Background of an event card: the event's first photo, or a dark map-style panel if it has no photo yet
function EventCardPhoto({ event }: EventCardProps) {
  if (event.imageUrls.length === 0) {
    return (
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night-raised">
        <div className="map-grid absolute inset-0" />
        <CalendarDays
          className="absolute left-1/2 top-[38%] size-24 -translate-x-1/2 -translate-y-1/2 text-white/12"
          strokeWidth={1}
        />
      </div>
    )
  }

  return (
    <img
      src={getFileUrl(event.imageUrls[0])}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-1200 ease-out group-hover:scale-105"
    />
  )
}

// One event: a compact tall card (same look as the tour cards) with the event photo behind it,
// the name, the location and a link to the event page.
// The whole card is one link (the link stretches over the card with `after:absolute after:inset-0`).
export function EventCard({ event }: EventCardProps) {
  return (
    <article className="group relative isolate flex aspect-4/5 flex-col overflow-hidden rounded-3xl bg-night-raised shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(252,98,3,0.45)] hover:ring-white/25 has-focus-visible:ring-2 has-focus-visible:ring-accent">
      <EventCardPhoto event={event} />

      {/* Dark fade from the bottom, so the white text is readable on any photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/60 via-45% to-night/20"
      />

      {/* Top of the card: an "Event" label */}
      <div className="flex justify-end p-4 sm:p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-night/45 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
          <CalendarDays aria-hidden="true" className="size-3.5 text-accent-bright" strokeWidth={2} />
          Event
        </span>
      </div>

      {/* Bottom of the card (mt-auto pushes it down): name, location and the link */}
      <div className="mt-auto p-4 sm:p-5">
        <h3 className="text-xl font-semibold leading-tight tracking-tight text-white xl:text-[1.4rem]">{event.name}</h3>

        <p className="mt-2 flex items-start gap-1.5 text-[13px] leading-relaxed text-white/70">
          <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-accent-bright" strokeWidth={1.75} />
          <span className="line-clamp-2">{event.address}</span>
        </p>

        <Link
          to={buildEventLink(event.id)}
          className="mt-4 flex items-center justify-between border-t border-white/15 pt-3.5 text-sm font-semibold text-white after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none"
        >
          <span>
            View event
            <span className="sr-only">: {event.name}</span>
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur-md transition duration-500 group-hover:bg-accent group-hover:ring-accent">
            <ArrowRight
              aria-hidden="true"
              className="size-4 -rotate-45 transition-transform duration-500 group-hover:rotate-0"
              strokeWidth={2}
            />
          </span>
        </Link>
      </div>
    </article>
  )
}
