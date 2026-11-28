import { Ship } from 'lucide-react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { usePublicPorts } from '../hooks/usePublicPorts'
import { PortsCarousel } from './PortsCarousel'
import { PortsHeader } from './PortsHeader'
import { PortsSkeleton } from './PortsSkeleton'

// Page-width box with the page's side padding (the carousel itself runs the full screen width)
const containerClasses = 'mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8'

// "Ports" section on the home page (the menu's "Ports" link jumps here with /#ports).
// The ports come from the server: the ones the office manages on the admin panel's
// "Ports" page. Heading on top, a sideways-scrolling carousel of port cards underneath.
export function PortsSection() {
  return (
    <section
      id="ports"
      aria-labelledby="ports-heading"
      className="relative isolate overflow-clip border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft glows behind the list (decoration only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-56 top-0 size-[600px] rounded-full bg-accent/10 blur-[150px]" />
        <div className="absolute -right-48 bottom-0 size-[560px] rounded-full bg-dusk/10 blur-[150px]" />
      </div>

      <div className={containerClasses}>
        <PortsHeader />
      </div>

      <div className="mt-14 lg:mt-16">
        <PortsContent />
      </div>
    </section>
  )
}

// Picks what to show next to the heading: placeholder rows while loading, a message if something
// went wrong or there are no ports, otherwise the list of ports
function PortsContent() {
  const portsQuery = usePublicPorts()

  function retryLoading(): void {
    portsQuery.refetch()
  }

  if (portsQuery.isPending) {
    return <PortsSkeleton />
  }

  if (portsQuery.isError) {
    return (
      <SectionNotice
        icon={Ship}
        title="We couldn't load our ports just now"
        message="Please try again in a moment, or give us a call and we'll arrange your port transfer."
        onRetry={retryLoading}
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

  return <PortsCarousel ports={portsQuery.data} />
}
