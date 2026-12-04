import { BadgePoundSterling, Plane, PlaneLanding, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import { formatMoney } from '../../../../shared/utils/formatMoney'
import type { PublicAirport, PublicAirportRoute } from '../../types/airport'
import { getRouteMaxPassengers } from '../../utils/getRouteMaxPassengers'

type AirportRouteHeroProps = {
  airport: PublicAirport
  route: PublicAirportRoute
  // Price of the cheapest vehicle (0 = no prices yet)
  startingPrice: number
}

// Title block of the route page: small label, route name, one line saying where the transfer goes,
// and a row of short facts (starting price, flight tracking, passengers, licensed drivers)
export function AirportRouteHero({ airport, route, startingPrice }: AirportRouteHeroProps) {
  const maxPassengers = getRouteMaxPassengers(route)

  return (
    <header className="motion-safe:animate-rise-in">
      <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent-bright">
        <PlaneLanding aria-hidden="true" className="size-4" strokeWidth={2} />
        Airport transfer
      </p>

      <h1 className="mt-4 max-w-4xl text-[34px] font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[56px]">
        {route.name}
      </h1>

      <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
        Private, fixed-fare transfer from <span className="font-medium text-white">{airport.name}</span>
        {route.address !== '' && (
          <>
            {' '}
            to <span className="font-medium text-white">{route.address}</span>
          </>
        )}
        .
      </p>

      <ul className="mt-7 flex flex-wrap gap-2.5">
        {startingPrice > 0 && (
          <li className="inline-flex items-center gap-2 rounded-full bg-accent/12 px-3.5 py-2 text-sm font-semibold text-white ring-1 ring-accent/35">
            <BadgePoundSterling aria-hidden="true" className="size-4 text-accent-bright" strokeWidth={2} />
            From {formatMoney(startingPrice)}
          </li>
        )}
        <HeroFact icon={Plane} text="Flight tracked" />
        {maxPassengers > 0 && <HeroFact icon={Users} text={`Up to ${maxPassengers} passengers`} />}
        <HeroFact icon={ShieldCheck} text="Licensed drivers" />
      </ul>
    </header>
  )
}

type HeroFactProps = {
  icon: LucideIcon
  text: string
}

// One small fact pill under the route name, e.g. "Flight tracked"
function HeroFact({ icon: Icon, text }: HeroFactProps) {
  return (
    <li className="inline-flex items-center gap-2 rounded-full bg-white/4 px-3.5 py-2 text-sm text-white/75 ring-1 ring-white/10">
      <Icon aria-hidden="true" className="size-4 text-accent-bright" strokeWidth={1.75} />
      {text}
    </li>
  )
}
