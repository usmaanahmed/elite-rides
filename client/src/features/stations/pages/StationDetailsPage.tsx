import { TrainFront } from 'lucide-react'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { StationBookingCard } from '../components/details/StationBookingCard'
import { StationBreadcrumbs } from '../components/details/StationBreadcrumbs'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { StationDetailsTitle } from '../components/details/StationDetailsTitle'
import { StationGallery } from '../components/details/StationGallery'
import { StationRoutes } from '../components/details/StationRoutes'
import { OtherStations } from '../components/details/OtherStations'
import { usePublicStation } from '../hooks/usePublicStations'
import type { PublicStation } from '../types/station'

// Page for one station (/stations/:stationId), opened from the station cards on the home page.
// Shows the station name, all its photos and every route with its address and fixed prices.
export function StationDetailsPage() {
  const params = useParams()
  const stationId = params.stationId || ''

  // Start at the top of the page when opening a station (also when moving to another station)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [stationId])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <StationDetailsBackground />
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

// Picks what to show: placeholder while loading, a message if the station can't be found,
// otherwise the station details
function StationDetailsContent({ stationId }: StationDetailsContentProps) {
  const stationQuery = usePublicStation(stationId)

  function retryLoading(): void {
    stationQuery.refetch()
  }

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
          onRetry={retryLoading}
        />
      </div>
    )
  }

  return <StationDetails station={stationQuery.data} />
}

type StationDetailsProps = {
  station: PublicStation
}

// The loaded station: title, photo gallery, then the routes on the left
// with the booking card on the right (the card stays in view while scrolling on wide screens)
function StationDetails({ station }: StationDetailsProps) {
  // Browser tab title, e.g. "Euston Station transfers | Elite Rides"
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${station.name} transfers | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [station.name])

  return (
    <>
      <StationBreadcrumbs stationName={station.name} />

      <div className="mt-10 lg:mt-12">
        <StationDetailsTitle station={station} />
      </div>

      <div className="mt-10 lg:mt-14">
        <StationGallery station={station} />
      </div>

      <div className="mt-16 grid items-start gap-12 lg:mt-24 lg:grid-cols-[1fr_380px] lg:gap-16 xl:gap-24">
        <div className="min-w-0 space-y-16 lg:space-y-20">
          <StationRoutes station={station} />
        </div>
        <aside className="lg:sticky lg:top-8">
          <StationBookingCard stationName={station.name} />
        </aside>
      </div>

      <OtherStations currentStationId={station.id} />
    </>
  )
}

// Decorative layers behind the page (same style as the hero and booking pages)
function StationDetailsBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -right-56 -top-56 size-[680px] rounded-full bg-accent/12 blur-[150px]" />
      <div className="absolute -left-56 top-[40%] size-[560px] rounded-full bg-dusk/10 blur-[150px]" />
      <div className="map-grid absolute inset-x-0 top-0 h-[900px]" />
    </div>
  )
}
