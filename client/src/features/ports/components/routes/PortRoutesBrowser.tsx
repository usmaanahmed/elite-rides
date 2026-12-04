import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { PublicPort } from '../../types/port'
import { buildAllRoutesLink } from '../../utils/buildPortRouteLink'
import { PortBadges } from './PortBadges'
import { PortRouteGrid } from './PortRouteGrid'

type PortRoutesBrowserProps = {
  ports: PublicPort[]
  // The port that is open first ('' = the first port of the list)
  initialPortId: string
  // true = home page: only 2 rows of cards and a "View all routes" link. false = every route.
  limitToTwoRows: boolean
}

// Finds a port by its id. Gives the first port when there is no port with this id.
function pickPort(ports: PublicPort[], portId: string): PublicPort {
  const foundPort = ports.find((port) => port.id === portId)
  if (foundPort) {
    return foundPort
  }
  return ports[0]
}

// Port badges on top. The routes of the chosen port are shown below them.
// Needs at least one port in the list.
export function PortRoutesBrowser({ ports, initialPortId, limitToTwoRows }: PortRoutesBrowserProps) {
  const [selectedPortId, setSelectedPortId] = useState(initialPortId)
  const selectedPort = pickPort(ports, selectedPortId)

  // "View all" is only useful when some cards are left out of the first 2 rows
  const showViewAll = limitToTwoRows && selectedPort.routes.length > 2

  return (
    <div>
      <PortBadges ports={ports} selectedPortId={selectedPort.id} onSelect={setSelectedPortId} />

      <div className="mt-8">
        <PortRouteGrid port={selectedPort} limitToTwoRows={limitToTwoRows} />
      </div>

      {showViewAll && (
        <div className="mt-8 flex justify-center">
          <Link
            to={buildAllRoutesLink(selectedPort.id)}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold text-white shadow-[0_14px_34px_-12px_rgba(252,98,3,0.7)] transition hover:bg-accent-bright"
          >
            View all routes
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </Link>
        </div>
      )}
    </div>
  )
}
