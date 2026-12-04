import { TrainFront } from 'lucide-react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { usePublicStations } from '../hooks/usePublicStations'
import { StationRoutesBrowser } from './routes/StationRoutesBrowser'
import { StationPerks } from './StationPerks'
import { StationsHeader } from './StationsHeader'
import { StationsSkeleton } from './StationsSkeleton'

// "Stations" section on the home page (the menu's "Stations" link jumps here with /#stations).
// The stations come from the server: the ones the office manages on the admin panel's
// "Stations" page. `isolate` keeps the background glows inside this section.
export function StationsSection() {
  return (
    <section
      id="stations"
      aria-labelledby="stations-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft glows behind the cards (decoration only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-56 top-1/4 size-[620px] rounded-full bg-dusk/10 blur-[150px]" />
        <div className="absolute -left-40 bottom-0 size-[520px] rounded-full bg-accent/10 blur-[150px]" />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <StationsHeader />

        <div className="mt-14 lg:mt-16">
          <StationsContent />
        </div>

        <div className="mt-5">
          <StationPerks />
        </div>
      </div>
    </section>
  )
}

// Picks what to show under the heading: placeholder cards while loading, a message if something
// went wrong or there are no stations, otherwise the grid of station cards
function StationsContent() {
  const stationsQuery = usePublicStations()

  function retryLoading(): void {
    stationsQuery.refetch()
  }

  if (stationsQuery.isPending) {
    return <StationsSkeleton />
  }

  if (stationsQuery.isError) {
    return (
      <SectionNotice
        icon={TrainFront}
        title="We couldn't load our stations just now"
        message="Please try again in a moment, or give us a call and we'll arrange your station transfer."
        onRetry={retryLoading}
      />
    )
  }

  if (stationsQuery.data.length === 0) {
    return (
      <SectionNotice
        icon={TrainFront}
        title="Station transfers on request"
        message="Give us a call with your train details and we'll arrange your pickup or drop-off."
      />
    )
  }

  return <StationRoutesBrowser stations={stationsQuery.data} initialStationId="" limitToTwoRows={true} />
}
