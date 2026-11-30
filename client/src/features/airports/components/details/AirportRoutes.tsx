import type { PublicAirport } from '../../types/airport'
import { AirportRouteCard } from './AirportRouteCard'

type AirportRoutesProps = {
  airport: PublicAirport
}

// "Routes" section of the airport page: every route of the airport, one after the other
export function AirportRoutes({ airport }: AirportRoutesProps) {
  return (
    <section id="airport-routes" aria-labelledby="airport-routes-heading" className="scroll-mt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Fixed price transfers</p>
      <h2 id="airport-routes-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
        Routes from{' '}
        <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
          {airport.name}
        </span>
      </h2>

      {airport.routes.length === 0 ? (
        <p className="mt-8 text-base text-white/50">
          Call us with your flight details and we'll arrange your transfer from {airport.name}.
        </p>
      ) : (
        <div className="mt-10 space-y-16 lg:space-y-20">
          {airport.routes.map((route) => (
            <AirportRouteCard key={route.id} airport={airport} route={route} />
          ))}
        </div>
      )}
    </section>
  )
}
