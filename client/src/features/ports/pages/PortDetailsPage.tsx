import { Ship } from 'lucide-react'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { PortBookingCard } from '../components/details/PortBookingCard'
import { PortBreadcrumbs } from '../components/details/PortBreadcrumbs'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { PortDetailsTitle } from '../components/details/PortDetailsTitle'
import { PortGallery } from '../components/details/PortGallery'
import { PortRoutes } from '../components/details/PortRoutes'
import { OtherPorts } from '../components/details/OtherPorts'
import { usePublicPort } from '../hooks/usePublicPorts'
import type { PublicPort } from '../types/port'

// Page for one port (/ports/:portId), opened from the port cards on the home page.
// Shows the port name, all its photos and every route with its address and fixed prices.
export function PortDetailsPage() {
  const params = useParams()
  const portId = params.portId || ''

  // Start at the top of the page when opening a port (also when moving to another port)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [portId])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <PortDetailsBackground />
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-32">
        <PortDetailsContent portId={portId} />
      </main>
      <SiteFooter />
    </div>
  )
}

type PortDetailsContentProps = {
  portId: string
}

// Picks what to show: placeholder while loading, a message if the port can't be found,
// otherwise the port details
function PortDetailsContent({ portId }: PortDetailsContentProps) {
  const portQuery = usePublicPort(portId)

  function retryLoading(): void {
    portQuery.refetch()
  }

  if (portQuery.isPending) {
    return <AirportDetailsSkeleton />
  }

  if (portQuery.isError) {
    return (
      <div className="mt-10">
        <SectionNotice
          icon={Ship}
          title="We couldn't find this port"
          message="It may have been removed, or the connection dropped. Please try again, or call us and we'll arrange your transfer."
          onRetry={retryLoading}
        />
      </div>
    )
  }

  return <PortDetails port={portQuery.data} />
}

type PortDetailsProps = {
  port: PublicPort
}

// The loaded port: title, photo gallery, then the routes on the left
// with the booking card on the right (the card stays in view while scrolling on wide screens)
function PortDetails({ port }: PortDetailsProps) {
  // Browser tab title, e.g. "Southampton Port transfers | Elite Rides"
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${port.name} transfers | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [port.name])

  return (
    <>
      <PortBreadcrumbs portName={port.name} />

      <div className="mt-10 lg:mt-12">
        <PortDetailsTitle port={port} />
      </div>

      <div className="mt-10 lg:mt-14">
        <PortGallery port={port} />
      </div>

      <div className="mt-16 grid items-start gap-12 lg:mt-24 lg:grid-cols-[1fr_380px] lg:gap-16 xl:gap-24">
        <div className="min-w-0 space-y-16 lg:space-y-20">
          <PortRoutes port={port} />
        </div>
        <aside className="lg:sticky lg:top-8">
          <PortBookingCard portName={port.name} />
        </aside>
      </div>

      <OtherPorts currentPortId={port.id} />
    </>
  )
}

// Decorative layers behind the page (same style as the hero and booking pages)
function PortDetailsBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -right-56 -top-56 size-[680px] rounded-full bg-accent/12 blur-[150px]" />
      <div className="absolute -left-56 top-[40%] size-[560px] rounded-full bg-dusk/10 blur-[150px]" />
      <div className="map-grid absolute inset-x-0 top-0 h-[900px]" />
    </div>
  )
}
