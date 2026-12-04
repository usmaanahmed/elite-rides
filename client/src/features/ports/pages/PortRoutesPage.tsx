import { Ship } from 'lucide-react'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { PortsSkeleton } from '../components/PortsSkeleton'
import { PortRoutesBrowser } from '../components/routes/PortRoutesBrowser'
import { usePublicPorts } from '../hooks/usePublicPorts'

// "All routes" page (/port-routes), opened with "View all routes" on the home page.
// Same port badges as the home page, but every route of the chosen port is shown.
// "?port=ID" opens the page with that port already chosen.
export function PortRoutesPage() {
  const [searchParams] = useSearchParams()
  const portId = searchParams.get('port') || ''

  // Start at the top of the page, and give the browser tab a title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `Port routes | ${COMPANY.name}`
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
          Port transfers
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
          All port routes
        </h1>
        <p className="mt-4 max-w-2xl text-base text-white/60">
          Choose a port to see all its routes with fixed prices.
        </p>

        <div className="mt-10">
          <RoutesContent portId={portId} />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

type RoutesContentProps = {
  portId: string
}

// Placeholder while loading, a message if something went wrong or there are no ports, otherwise the routes
function RoutesContent({ portId }: RoutesContentProps) {
  const portsQuery = usePublicPorts()

  if (portsQuery.isPending) {
    return <PortsSkeleton />
  }

  if (portsQuery.isError) {
    return (
      <SectionNotice
        icon={Ship}
        title="We couldn't load our routes just now"
        message="Please try again in a moment, or give us a call and we'll arrange your port transfer."
        onRetry={() => portsQuery.refetch()}
      />
    )
  }

  if (portsQuery.data.length === 0) {
    return (
      <SectionNotice
        icon={Ship}
        title="Port transfers on request"
        message="Give us a call with your ship details and we'll arrange your pickup or drop-off."
      />
    )
  }

  return <PortRoutesBrowser ports={portsQuery.data} initialPortId={portId} limitToTwoRows={false} />
}
