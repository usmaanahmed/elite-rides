import { CalendarDays, ChevronRight, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { ROUTES } from '../../../shared/constants/routes'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { FixedPriceVehicleList } from '../../fixedPrice/components/FixedPriceVehicleList'
import { AirportGallery } from '../../airports/components/details/AirportGallery'
import { EventPickupInput } from '../components/EventPickupInput'
import { EventTripMap } from '../components/EventTripMap'
import { buildEventLink } from '../utils/buildEventLink'
import { usePublicEvent } from '../hooks/usePublicEvents'
import type { PublicEvent } from '../types/event'

// Page for one event (/events/:eventId), opened from the event cards on the home page.
// Shows the title, photos and description, and lets the customer choose a pickup address.
// The map then shows the Pick Up and the Drop off (the event's location).
export function EventDetailsPage() {
  const params = useParams()
  const eventId = params.eventId || ''

  // Start at the top of the page when opening an event (also when moving to another event)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [eventId])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-[680px] rounded-full bg-accent/12 blur-[150px]" />
        <div className="absolute -left-56 top-[40%] size-[560px] rounded-full bg-dusk/10 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-[900px]" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-32">
        <EventDetailsContent eventId={eventId} />
      </main>
      <SiteFooter />
    </div>
  )
}

type EventDetailsContentProps = {
  eventId: string
}

// Picks what to show: placeholder while loading, a message if the event can't be found, otherwise the event
function EventDetailsContent({ eventId }: EventDetailsContentProps) {
  const eventQuery = usePublicEvent(eventId)

  if (eventQuery.isPending) {
    return <AirportDetailsSkeleton />
  }

  if (eventQuery.isError) {
    return (
      <div className="mt-10">
        <SectionNotice
          icon={CalendarDays}
          title="We couldn't find this event"
          message="It may have been removed, or the connection dropped. Please try again, or call us and we'll arrange your transfer."
          onRetry={() => eventQuery.refetch()}
        />
      </div>
    )
  }

  return <EventDetails event={eventQuery.data} />
}

type EventDetailsProps = {
  event: PublicEvent
}

// The loaded event: breadcrumbs, title, photo gallery, description, pickup box and the trip map
function EventDetails({ event }: EventDetailsProps) {
  // What the customer is typing in the pickup box
  const [typedPickup, setTypedPickup] = useState('')
  // The pickup address shown on the map (set when they pick a suggestion or press Enter / "Show on map")
  const [mapPickup, setMapPickup] = useState('')

  // Browser tab title, e.g. "Wimbledon | Elite Rides"
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${event.name} | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [event.name])

  function pickSuggestion(address: string): void {
    setTypedPickup(address)
    setMapPickup(address)
  }

  function showTypedPickupOnMap(): void {
    setMapPickup(typedPickup.trim())
  }

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/45">
          <li>
            <Link to={ROUTES.home} className="transition-colors hover:text-white">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </li>
          <li>
            <Link to="/#events" className="transition-colors hover:text-white">
              Events
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </li>
          <li aria-current="page" className="truncate font-medium text-white/80">
            {event.name}
          </li>
        </ol>
      </nav>

      <div className="mt-10 motion-safe:animate-rise-in lg:mt-12">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          Elite event
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
          {event.name}
        </h1>
        <p className="mt-5 flex items-start gap-2 text-base text-white/60">
          <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-bright" strokeWidth={1.75} />
          {event.address}
        </p>
      </div>

      <div className="mt-10 lg:mt-14">
        <AirportGallery airport={event} />
      </div>

      <div className="mt-16 grid items-start gap-12 lg:mt-24 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="min-w-0">
          {event.description !== '' && (
            <div className="mb-10">
              <h2 className="text-2xl font-semibold tracking-tight text-white">About this event</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-white/65">{event.description}</p>
            </div>
          )}

          <h2 className="text-2xl font-semibold tracking-tight text-white">Where should we pick you up?</h2>
          <p className="mt-3 text-sm text-white/55">
            Enter your pickup address. Your Pick Up and the event (Drop off) are shown on the map.
          </p>
          <label htmlFor="eventPickup" className="sr-only">
            Pickup address
          </label>
          <div className="mt-5">
            <EventPickupInput
              id="eventPickup"
              value={typedPickup}
              onChange={setTypedPickup}
              onPick={pickSuggestion}
              onEnter={showTypedPickupOnMap}
            />
          </div>
          <button
            type="button"
            onClick={showTypedPickupOnMap}
            className="mt-4 inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
          >
            Show on map
          </button>

          <div className="mt-10">
            <FixedPriceVehicleList
              sourceType="event"
              sourceId={event.id}
              sourceName={event.name}
              backLink={buildEventLink(event.id)}
              vehicles={event.vehicles}
              fixedDropoff={event.address}
              startingPickup={typedPickup.trim()}
              sectionId="event-vehicles"
            />
          </div>
        </div>

        <div className="lg:sticky lg:top-8">
          <EventTripMap eventName={event.name} dropoffAddress={event.address} pickupAddress={mapPickup} />
        </div>
      </div>
    </>
  )
}
