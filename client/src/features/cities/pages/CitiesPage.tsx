import { Building2 } from 'lucide-react'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { CitiesBrowser } from '../components/CitiesBrowser'
import { usePublicCities } from '../hooks/usePublicCities'

// "All cities" page (/cities), opened with "View more" on the home page.
// Same city buttons as the home page, but every route of the chosen city is shown.
// "?city=ID" opens the page with that city already chosen.
export function CitiesPage() {
  const [searchParams] = useSearchParams()
  const cityId = searchParams.get('city') || ''

  // Start at the top of the page, and give the browser tab a title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `City to city | ${COMPANY.name}`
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
          City to city
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
          All city routes
        </h1>
        <p className="mt-4 max-w-2xl text-base text-white/60">Choose a city to see all its routes with fixed prices.</p>

        <div className="mt-10">
          <CitiesContent cityId={cityId} />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

// Placeholder while loading, a message if something went wrong or there are no cities, otherwise the routes
function CitiesContent({ cityId }: { cityId: string }) {
  const citiesQuery = usePublicCities()

  if (citiesQuery.isPending) {
    return <div aria-hidden="true" className="h-96 animate-pulse rounded-3xl bg-night-raised" />
  }

  if (citiesQuery.isError) {
    return (
      <SectionNotice
        icon={Building2}
        title="We couldn't load our cities just now"
        message="Please try again in a moment, or give us a call and we'll arrange your city transfer."
        onRetry={() => citiesQuery.refetch()}
      />
    )
  }

  if (citiesQuery.data.length === 0) {
    return (
      <SectionNotice
        icon={Building2}
        title="City transfers on request"
        message="Give us a call with your pickup and drop-off and we'll arrange your journey."
      />
    )
  }

  return <CitiesBrowser cities={citiesQuery.data} initialCityId={cityId} limitToOneRow={false} />
}
