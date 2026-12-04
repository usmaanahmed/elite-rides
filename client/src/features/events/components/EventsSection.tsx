import { CalendarDays } from 'lucide-react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { usePublicEvents } from '../hooks/usePublicEvents'
import { EventsCarousel } from './EventsCarousel'

// Page-width box with the page's side padding (the slider itself runs the full screen width)
const containerClasses = 'mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8'

// "Events" section on the home page (the same look as the tours section).
// The events come from the server: the ones the office manages on the admin panel's "Events" page.
// The section stays hidden while loading and when there are no events, so the page has no empty gap.
export function EventsSection() {
  const eventsQuery = usePublicEvents()

  if (eventsQuery.isPending) {
    return null
  }

  let content = null
  if (eventsQuery.isError) {
    content = (
      <div className={containerClasses}>
        <SectionNotice
          icon={CalendarDays}
          title="We couldn't load our events just now"
          message="Please try again in a moment, or give us a call and we'll arrange your event transfer."
          onRetry={() => eventsQuery.refetch()}
        />
      </div>
    )
  } else if (eventsQuery.data.length > 0) {
    content = <EventsCarousel events={eventsQuery.data} />
  } else {
    return null
  }

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft glows behind the cards (decoration only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-56 top-1/4 size-[620px] rounded-full bg-dusk/10 blur-[150px]" />
        <div className="absolute -right-40 bottom-0 size-[520px] rounded-full bg-accent/10 blur-[150px]" />
      </div>

      <div className={containerClasses}>
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
              <span className="h-px w-8 bg-accent" />
              Elite events
            </p>
            <h2
              id="events-heading"
              className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
            >
              Arrive in style.
            </h2>
          </div>

          <p className="max-w-md text-base leading-relaxed text-white/60 lg:pb-2">
            Going to a big event? Choose it, tell us where to pick you up and see your journey on the map.
          </p>
        </div>
      </div>

      {/* Full width, so the slider can run to the screen edges */}
      <div className="mt-14 lg:mt-16">{content}</div>
    </section>
  )
}
