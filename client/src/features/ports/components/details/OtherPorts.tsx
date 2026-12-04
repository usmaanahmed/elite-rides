import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { usePublicPorts } from '../../hooks/usePublicPorts'
import type { PublicPort } from '../../types/port'
import { PortCard } from '../PortCard'

// At most this many other ports are shown at the bottom of the page
const MAX_OTHER_PORTS = 3

type OtherPortsProps = {
  // The port this page is about (left out of the list)
  currentPortId: string
}

type OtherPort = {
  port: PublicPort
  // Place in the full list (same number as on the home page)
  position: number
}

// "Other ports we cover" at the bottom of the port page, using the same cards as the home page.
// Shows nothing while loading, on an error, or when there are no other ports.
export function OtherPorts({ currentPortId }: OtherPortsProps) {
  const portsQuery = usePublicPorts()

  if (!portsQuery.data) {
    return null
  }

  const otherPorts: OtherPort[] = []
  for (let index = 0; index < portsQuery.data.length; index++) {
    const port = portsQuery.data[index]
    if (port.id !== currentPortId && otherPorts.length < MAX_OTHER_PORTS) {
      otherPorts.push({ port: port, position: index + 1 })
    }
  }

  if (otherPorts.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="other-ports-heading" className="mt-24 border-t border-white/10 pt-16 lg:mt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="other-ports-heading"
          className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
        >
          Other ports we cover
        </h2>
        <Link
          to="/#ports"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white"
        >
          All ports
          <ArrowRight
            aria-hidden="true"
            className="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {otherPorts.map((item) => (
          <li key={item.port.id}>
            <PortCard port={item.port} position={item.position} />
          </li>
        ))}
      </ul>
    </section>
  )
}
