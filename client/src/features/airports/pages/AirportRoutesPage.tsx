import { PlaneTakeoff } from 'lucide-react'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { AirportsSkeleton } from '../components/AirportsSkeleton'
import { AirportRoutesBrowser } from '../components/routes/AirportRoutesBrowser'
import { usePublicAirports } from '../hooks/usePublicAirports'

// "All routes" page (/airport-routes), opened with "View all routes" on the home page.
// Same airport badges as the home page, but every route of the chosen airport is shown.
// "?airport=ID" opens the page with that airport already chosen.
export function AirportRoutesPage() {
  const [searchParams] = useSearchParams()
  const airportId = searchParams.get('airport') || ''

  // Start at the top of the page, and give the browser tab a title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `Airport routes | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-170 rounded-full bg-accent/12 blur-[150px]" />
        <div className="absolute -left-56 top-[40%] size-140 rounded-full bg-dusk/10 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-225" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-360 px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pb-32">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          Airport transfers
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
          All airport routes
        </h1>
        <p className="mt-4 max-w-2xl text-base text-white/60">
          Choose an airport to see all its routes with fixed prices.
        </p>

        <div className="mt-10">
          <RoutesContent airportId={airportId} />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

type RoutesContentProps = {
  airportId: string
}

// Placeholder while loading, a message if something went wrong or there are no airports, otherwise the routes
function RoutesContent({ airportId }: RoutesContentProps) {
  const airportsQuery = usePublicAirports()

  if (airportsQuery.isPending) {
    return <AirportsSkeleton />
  }

  if (airportsQuery.isError) {
    return (
      <SectionNotice
        icon={PlaneTakeoff}
        title="We couldn't load our routes just now"
        message="Please try again in a moment, or give us a call and we'll arrange your airport transfer."
        onRetry={() => airportsQuery.refetch()}
      />
    )
  }

  if (airportsQuery.data.length === 0) {
    return (
      <SectionNotice
        icon={PlaneTakeoff}
        title="Airport transfers on request"
        message="Give us a call with your flight details and we'll arrange your pickup or drop-off."
      />
    )
  }

  return <AirportRoutesBrowser airports={airportsQuery.data} initialAirportId={airportId} limitToTwoRows={false} />
}
