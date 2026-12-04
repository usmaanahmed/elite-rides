import { PlaneTakeoff } from 'lucide-react'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { FixedPriceVehicleList } from '../../fixedPrice/components/FixedPriceVehicleList'
import { AirportDetailsSkeleton } from '../components/details/AirportDetailsSkeleton'
import { AirportGallery } from '../components/details/AirportGallery'
import { AirportJourneyMap } from '../components/routeDetails/AirportJourneyMap'
import { AirportRouteBreadcrumbs } from '../components/routeDetails/AirportRouteBreadcrumbs'
import { AirportRouteHero } from '../components/routeDetails/AirportRouteHero'
import { AirportRouteMobileBar } from '../components/routeDetails/AirportRouteMobileBar'
import { AirportRouteSteps } from '../components/routeDetails/AirportRouteSteps'
import { AirportRouteSummaryCard } from '../components/routeDetails/AirportRouteSummaryCard'
import { RouteSectionHeading } from '../components/routeDetails/RouteSectionHeading'
import { usePublicAirports } from '../hooks/usePublicAirports'
import { buildAirportRouteLink } from '../utils/buildAirportRouteLink'
import { findAirportRoute, type FoundAirportRoute } from '../utils/findAirportRoute'
import { getRouteStartingPrice } from '../utils/getRouteStartingPrice'

// id of the vehicle list; the booking card and the phone bar jump to it
const VEHICLES_SECTION_ID = 'fixed-price-vehicles'

// Every section in the left column: a thin line above it (not above the first one) and the same spacing
const sectionClasses = 'border-t border-white/10 py-12 first:border-t-0 first:pt-0 lg:py-14'

// Page for one route (/airport-routes/:routeId), opened from a route card.
// Shows the route name, photos, the vehicles with fixed prices, a map of the journey,
// the description and how booking works, with a booking card on the side.
export function AirportRouteDetailsPage() {
  const params = useParams()
  const routeId = params.routeId || ''

  // Start at the top of the page when opening a route
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [routeId])

  return (
    // pb-24 on phones: room for the price bar stuck to the bottom of the screen
    <div className="relative isolate min-h-svh overflow-x-clip pb-24 lg:pb-0">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-170 rounded-full bg-accent/12 blur-[150px]" />
        <div className="absolute -left-56 top-[40%] size-140 rounded-full bg-dusk/10 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-225" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-360 px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-28">
        <RouteDetailsContent routeId={routeId} />
      </main>
      <SiteFooter />
    </div>
  )
}

type RouteDetailsContentProps = {
  routeId: string
}

// Placeholder while loading, a message if the route can't be found, otherwise the route details
function RouteDetailsContent({ routeId }: RouteDetailsContentProps) {
  const airportsQuery = usePublicAirports()

  if (airportsQuery.isPending) {
    return <AirportDetailsSkeleton />
  }

  const found = findAirportRoute(airportsQuery.data ?? [], routeId)

  if (airportsQuery.isError || found === null) {
    return (
      <div className="mt-10">
        <SectionNotice
          icon={PlaneTakeoff}
          title="We couldn't find this route"
          message="It may have been removed, or the connection dropped. Please try again, or call us and we'll arrange your transfer."
          onRetry={() => airportsQuery.refetch()}
        />
      </div>
    )
  }

  return <RouteDetails found={found} />
}

type RouteDetailsProps = {
  found: FoundAirportRoute
}

// The loaded route: breadcrumbs, title and photos across the full width, then
// vehicles, map, description and steps on the left with the booking card on the right
function RouteDetails({ found }: RouteDetailsProps) {
  const { airport, route } = found
  const startingPrice = getRouteStartingPrice(route)
  const vehiclesHref = '#' + VEHICLES_SECTION_ID

  // The map needs a real place for the pickup: the airport's address, or its name if the office didn't set one
  let pickupAddress = airport.address
  if (pickupAddress === '') {
    pickupAddress = airport.name
  }

  // Browser tab title, e.g. "Heathrow to Central London | Elite Rides"
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${route.name} | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [route.name])

  return (
    <>
      <AirportRouteBreadcrumbs airportId={airport.id} airportName={airport.name} routeName={route.name} />

      <div className="mt-8 lg:mt-10">
        <AirportRouteHero airport={airport} route={route} startingPrice={startingPrice} />
      </div>

      <div className="mt-8 lg:mt-10">
        <AirportGallery airport={{ name: route.name, imageUrls: route.imageUrls }} />
      </div>

      <div className="mt-12 grid items-start gap-12 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-16">
        <div className="min-w-0">
          <div className={sectionClasses}>
            <FixedPriceVehicleList
              sourceType="airportRoute"
              sourceId={route.id}
              sourceName={route.name}
              backLink={buildAirportRouteLink(route.id)}
              vehicles={route.vehicles}
              fixedPickup={airport.name}
              pickupArea={airport.address}
              dropoffArea={route.address}
              sectionId={VEHICLES_SECTION_ID}
            />
          </div>

          <section aria-labelledby="route-journey-heading" className={sectionClasses}>
            <RouteSectionHeading
              id="route-journey-heading"
              eyebrow="Your journey"
              title="From the airport to your door"
              description="Your driver meets you at the airport and takes you anywhere in the drop-off area."
            />
            <div className="mt-8">
              <AirportJourneyMap routeName={route.name} pickupAddress={pickupAddress} dropoffAddress={route.address} />
            </div>
          </section>

          {route.description !== '' && (
            <section aria-labelledby="route-about-heading" className={sectionClasses}>
              <RouteSectionHeading id="route-about-heading" eyebrow="Overview" title="About this route" />
              <p className="mt-6 max-w-3xl whitespace-pre-line text-base leading-[1.8] text-white/65">
                {route.description}
              </p>
            </section>
          )}

          <section aria-labelledby="route-steps-heading" className={sectionClasses}>
            <RouteSectionHeading
              id="route-steps-heading"
              eyebrow="How it works"
              title="Booked in three simple steps"
            />
            <div className="mt-8">
              <AirportRouteSteps />
            </div>
          </section>
        </div>

        {/* Booking card: wide screens only (phones get the price bar at the bottom instead) */}
        <aside aria-label="Booking summary" className="hidden lg:sticky lg:top-6 lg:block">
          <AirportRouteSummaryCard
            airportName={airport.name}
            dropoffArea={route.address}
            startingPrice={startingPrice}
            vehiclesHref={vehiclesHref}
          />
        </aside>
      </div>

      <AirportRouteMobileBar startingPrice={startingPrice} vehiclesHref={vehiclesHref} />
    </>
  )
}
