import { Car, Tag, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { formatMoney } from '../../../../shared/utils/formatMoney'
import type { PublicCityRoute } from '../../types/city'
import { getRouteStartingPrice } from '../../utils/getRouteStartingPrice'

type Fact = {
  icon: LucideIcon
  label: string
  value: string
}

// The biggest number of passengers any vehicle of the route can take (0 when there are no vehicles)
function getMaxPassengers(route: PublicCityRoute): number {
  let maxPassengers = 0
  for (const vehicle of route.vehicles) {
    if (vehicle.passengerCapacity > maxPassengers) {
      maxPassengers = vehicle.passengerCapacity
    }
  }
  return maxPassengers
}

// Builds the quick facts of the route (only the ones we have data for)
function buildFacts(route: PublicCityRoute): Fact[] {
  const facts: Fact[] = []
  const startingPrice = getRouteStartingPrice(route)
  const maxPassengers = getMaxPassengers(route)

  if (startingPrice > 0) {
    facts.push({ icon: Tag, label: 'Fixed fare from', value: formatMoney(startingPrice) })
  }
  if (route.vehicles.length > 0) {
    let vehiclesText = route.vehicles.length + ' vehicles'
    if (route.vehicles.length === 1) {
      vehiclesText = '1 vehicle'
    }
    facts.push({ icon: Car, label: 'Choose from', value: vehiclesText })
  }
  if (maxPassengers > 0) {
    facts.push({ icon: Users, label: 'Up to', value: maxPassengers + ' passengers' })
  }
  return facts
}

// A row of small cards under the page title: price, number of vehicles, passengers
export function CityRouteFacts({ route }: { route: PublicCityRoute }) {
  const facts = buildFacts(route)
  if (facts.length === 0) {
    return null
  }

  return (
    <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:max-w-3xl">
      {facts.map((fact) => (
        <li
          key={fact.label}
          className="flex items-center gap-4 rounded-2xl bg-white/4 px-4 py-3.5 ring-1 ring-white/10"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent-bright">
            <fact.icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">{fact.label}</p>
            <p className="mt-0.5 truncate text-base font-semibold text-white">{fact.value}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
