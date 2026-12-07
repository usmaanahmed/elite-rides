import { ArrowRight, ChevronRight, Route } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { ROUTES } from '../../../shared/constants/routes'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { FixedPriceVehicleList } from '../../fixedPrice/components/FixedPriceVehicleList'
import { CityRouteBookingCard } from '../components/details/CityRouteBookingCard'
import { CityRouteFacts } from '../components/details/CityRouteFacts'
import { CityRouteGallery } from '../components/details/CityRouteGallery'
import { CityRouteMap } from '../components/details/CityRouteMap'
import { usePublicCities } from '../hooks/usePublicCities'
import { buildAllCitiesLink } from '../utils/buildCityLink'
import { buildCityRouteLink } from '../utils/buildCityRouteLink'
import { findCityRoute, type FoundCityRoute } from '../utils/findCityRoute'
import { getRouteStartingPrice } from '../utils/getRouteStartingPrice'

// Page for one city route (/city-routes/:routeId), opened from a route card.
// Shows the route name, its photos, the city, a map from pickup to drop-off and the vehicles with fixed prices.
export function CityRouteDetailsPage() {
  const params = useParams()
  const routeId = params.routeId || ''

  // Start at the top of the page when opening a route
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [routeId])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-170 rounded-full bg-accent/12 blur-[150px]" />
        <div className="absolute -left-56 top-[40%] size-140 rounded-full bg-dusk/10 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-225" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-360 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-32">
        <RouteDetailsContent routeId={routeId} />
      </main>
      <SiteFooter />
    </div>
  )
}

// Placeholder while loading, a message if the route can't be found, otherwise the route details
function RouteDetailsContent({ routeId }: { routeId: string }) {
  const citiesQuery = usePublicCities()

  if (citiesQuery.isPending) {
    return <AirportDetailsSkeleton />
  }

  const found = findCityRoute(citiesQuery.data ?? [], routeId)

  if (citiesQuery.isError || found === null) {
    return (
      <div className="mt-10">
        <SectionNotice
          icon={Route}
          title="We couldn't find this route"
          message="It may have been removed, or the connection dropped. Please try again, or call us and we'll arrange your transfer."
          onRetry={() => citiesQuery.refetch()}
        />
      </div>
    )
  }

  return <RouteDetails found={found} />
}

// Small arrow between the breadcrumb items
function BreadcrumbArrow() {
  return (
    <li aria-hidden="true">
      <ChevronRight className="size-3.5" strokeWidth={2} />
    </li>
  )
}

// The loaded route: breadcrumbs, title, facts, photo gallery, then the details on the left
// and the booking card on the right
function RouteDetails({ found }: { found: FoundCityRoute }) {
  const { city, route } = found

  // Browser tab title, e.g. "Manchester to London | Elite Rides"
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${route.name} | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [route.name])

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/45">
          <li>
            <Link to={ROUTES.home} className="transition-colors hover:text-white">
              Home
            </Link>
          </li>
          <BreadcrumbArrow />
          <li>
            <Link to={buildAllCitiesLink(city.id)} className="transition-colors hover:text-white">
              City to city
            </Link>
          </li>
          <BreadcrumbArrow />
          <li aria-current="page" className="truncate font-medium text-white/80">
            {route.name}
          </li>
        </ol>
      </nav>

      <div className="mt-10 motion-safe:animate-rise-in lg:mt-12">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          {city.name}
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
          {route.name}
        </h1>
        <CityRouteFacts route={route} />
        <Link
          to={buildAllCitiesLink(city.id)}
          className="group mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white"
        >
          All routes from {city.name}
          <ArrowRight
            aria-hidden="true"
            className="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>

      <div className="mt-10 lg:mt-14">
        <CityRouteGallery routeName={route.name} imageUrls={route.imageUrls || []} />
      </div>

      <div className="mt-16 grid items-start gap-12 lg:mt-24 lg:grid-cols-[1fr_380px] lg:gap-16 xl:gap-24">
        <div className="min-w-0 space-y-16 lg:space-y-20">
          {city.description !== '' && (
            <section aria-labelledby="route-about-heading">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Overview</p>
              <h2
                id="route-about-heading"
                className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
              >
                About {city.name}
              </h2>
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-white/65 sm:text-lg sm:leading-relaxed">
                {city.description}
              </p>
            </section>
          )}

          <section aria-labelledby="route-trip-heading">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Your journey</p>
            <h2 id="route-trip-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              Pick up and drop off
            </h2>
            <div className="mt-8">
              <CityRouteMap routeName={route.name} pickupAddress={city.address} dropoffAddress={route.address} />
            </div>
          </section>

          <FixedPriceVehicleList
            sourceType="cityRoute"
            sourceId={route.id}
            sourceName={route.name}
            backLink={buildCityRouteLink(route.id)}
            vehicles={route.vehicles}
            fixedPickup={city.address}
            fixedDropoff={route.address}
          />
        </div>
        <aside className="lg:sticky lg:top-8">
          <CityRouteBookingCard cityName={city.name} startingPrice={getRouteStartingPrice(route)} />
        </aside>
      </div>
    </>
  )
}
