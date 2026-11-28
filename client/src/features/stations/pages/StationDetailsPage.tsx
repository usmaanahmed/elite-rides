import { ChevronRight, MapPin, Navigation, TrainFront } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { ROUTES } from '../../../shared/constants/routes'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { AirportGallery } from '../../airports/components/details/AirportGallery'
import { AirportLocation } from '../../airports/components/details/AirportLocation'
import { buildGoogleMapsLink } from '../../airports/utils/buildMapLinks'
import { FixedPriceVehicleList } from '../../fixedPrice/components/FixedPriceVehicleList'
import { usePublicStation } from '../hooks/usePublicStations'
import type { PublicStation } from '../types/station'
import { buildStationLink } from '../utils/buildStationLink'

// Page for one station (/stations/:stationId), opened from the station cards on the home page.
// Shows everything the office saved for the station (name, address, description, photos)
// and the vehicles with their fixed prices. "Select" on a vehicle opens the fixed price booking page.
export function StationDetailsPage() {
  const params = useParams()
  const stationId = params.stationId || ''

  // Start at the top of the page when opening a station (also when moving to another station)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [stationId])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-[680px] rounded-full bg-accent/12 blur-[150px]" />
        <div className="absolute -left-56 top-[40%] size-[560px] rounded-full bg-dusk/10 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-[900px]" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-32">
        <StationDetailsContent stationId={stationId} />
      </main>
      <SiteFooter />
    </div>
  )
}

type StationDetailsContentProps = {
  stationId: string
}

// Picks what to show: placeholder while loading, a message if the station can't be found, otherwise the station
function StationDetailsContent({ stationId }: StationDetailsContentProps) {
  const stationQuery = usePublicStation(stationId)

  if (stationQuery.isPending) {
    return <AirportDetailsSkeleton />
  }

  if (stationQuery.isError) {
    return (
      <div className="mt-10">
        <SectionNotice
          icon={TrainFront}
          title="We couldn't find this station"
          message="It may have been removed, or the connection dropped. Please try again, or call us and we'll arrange your transfer."
          onRetry={() => stationQuery.refetch()}
        />
      </div>
    )
  }

  return <StationDetails station={stationQuery.data} />
}

type StationDetailsProps = {
  station: PublicStation
}

// The loaded station: breadcrumbs, title, photo gallery, description, vehicles and the map
function StationDetails({ station }: StationDetailsProps) {
  // Browser tab title, e.g. "Paddington Station transfers | Elite Rides"
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${station.name} transfers | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [station.name])

  let description = station.description
  if (description === '') {
    description = `Book a fixed-price Elite transfer to or from ${station.name}.`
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
            <Link to="/#stations" className="transition-colors hover:text-white">
              Stations
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </li>
          <li aria-current="page" className="truncate font-medium text-white/80">
            {station.name}
          </li>
        </ol>
      </nav>

      <div className="mt-10 grid gap-8 motion-safe:animate-rise-in lg:mt-12 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
            <span className="h-px w-8 bg-accent" />
            Station transfers
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
            {station.name}
          </h1>
          <p className="mt-5 flex items-start gap-2 text-base text-white/60">
            <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-bright" strokeWidth={1.75} />
            {station.address}
          </p>
        </div>
        <a
          href={buildGoogleMapsLink(station.address)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/10 lg:mb-1"
        >
          <Navigation aria-hidden="true" className="size-4 text-accent-bright" strokeWidth={2} />
          Directions
          <span className="sr-only"> (opens Google Maps in a new tab)</span>
        </a>
      </div>

      <div className="mt-10 lg:mt-14">
        {/* The gallery and map were made for airports, but only need the same fields a station has */}
        <AirportGallery airport={station} />
      </div>

      <div className="mx-auto mt-16 max-w-4xl space-y-16 lg:mt-24 lg:space-y-20">
        <section aria-labelledby="station-about-heading">
          <h2 id="station-about-heading" className="text-2xl font-semibold tracking-tight text-white">
            About this station
          </h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-white/70">{description}</p>
        </section>

        <FixedPriceVehicleList
          sourceType="station"
          sourceId={station.id}
          sourceName={station.name}
          backLink={buildStationLink(station.id)}
          vehicles={station.vehicles}
        />

        <AirportLocation airport={station} />
      </div>
    </>
  )
}
