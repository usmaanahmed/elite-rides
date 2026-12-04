import type { PublicPort } from '../../types/port'
import { PortRouteCard } from './PortRouteCard'

type PortRoutesProps = {
  port: PublicPort
}

// "Routes" section of the port page: every route of the port, one after the other
export function PortRoutes({ port }: PortRoutesProps) {
  return (
    <section id="port-routes" aria-labelledby="port-routes-heading" className="scroll-mt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Fixed price transfers</p>
      <h2 id="port-routes-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
        Routes from{' '}
        <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
          {port.name}
        </span>
      </h2>

      {port.routes.length === 0 ? (
        <p className="mt-8 text-base text-white/50">
          Call us with your ship details and we'll arrange your transfer from {port.name}.
        </p>
      ) : (
        <div className="mt-10 space-y-16 lg:space-y-20">
          {port.routes.map((route) => (
            <PortRouteCard key={route.id} port={port} route={route} />
          ))}
        </div>
      )}
    </section>
  )
}
