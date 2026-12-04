import type { PublicStation } from '../../types/station'
import { StationRouteCard } from './StationRouteCard'

type StationRoutesProps = {
  station: PublicStation
}

// "Routes" section of the station page: every route of the station, one after the other
export function StationRoutes({ station }: StationRoutesProps) {
  return (
    <section id="station-routes" aria-labelledby="station-routes-heading" className="scroll-mt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Fixed price transfers</p>
      <h2 id="station-routes-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
        Routes from{' '}
        <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
          {station.name}
        </span>
      </h2>

      {station.routes.length === 0 ? (
        <p className="mt-8 text-base text-white/50">
          Call us with your train details and we'll arrange your transfer from {station.name}.
        </p>
      ) : (
        <div className="mt-10 space-y-16 lg:space-y-20">
          {station.routes.map((route) => (
            <StationRouteCard key={route.id} station={station} route={route} />
          ))}
        </div>
      )}
    </section>
  )
}
