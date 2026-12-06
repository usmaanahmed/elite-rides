import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { PublicCity } from '../types/city'
import { buildAllCitiesLink } from '../utils/buildCityLink'
import { CityRouteGrid } from './CityRouteGrid'
import { CitySelector } from './CitySelector'

type CitiesBrowserProps = {
  cities: PublicCity[]
  // The city that is open first ('' = the first city of the list)
  initialCityId: string
  // true = home page: one row of cards and a "View more" link. false = every route.
  limitToOneRow: boolean
}

// Finds a city by its id. Gives the first city when there is no city with this id.
function pickCity(cities: PublicCity[], cityId: string): PublicCity {
  const foundCity = cities.find((city) => city.id === cityId)
  if (foundCity) {
    return foundCity
  }
  return cities[0]
}

// Classes for the "View more" button: it is only needed when some cards are left out of the first row
// (1 card per row on phones, 2 on tablets, 3 on wide screens). Needs at least one city in the list.
function getViewMoreClasses(routeCount: number): string {
  if (routeCount > 3) {
    return 'flex'
  }
  if (routeCount === 3) {
    return 'flex lg:hidden'
  }
  if (routeCount === 2) {
    return 'flex sm:hidden'
  }
  return 'hidden'
}

// City buttons on top, the routes of the chosen city below them
export function CitiesBrowser({ cities, initialCityId, limitToOneRow }: CitiesBrowserProps) {
  const [selectedCityId, setSelectedCityId] = useState(initialCityId)
  const selectedCity = pickCity(cities, selectedCityId)

  return (
    <div>
      <CitySelector cities={cities} selectedCityId={selectedCity.id} onSelect={setSelectedCityId} />

      <div className="mt-8 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Fixed price routes</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-white">From {selectedCity.name}</p>
        </div>
        <span className="text-sm text-white/50 tabular-nums">{selectedCity.routes.length} total</span>
      </div>

      <div className="mt-6">
        <CityRouteGrid city={selectedCity} limitToOneRow={limitToOneRow} />
      </div>

      {limitToOneRow && (
        <div className={`mt-8 justify-center ${getViewMoreClasses(selectedCity.routes.length)}`}>
          <Link
            to={buildAllCitiesLink(selectedCity.id)}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold text-white shadow-[0_14px_34px_-12px_rgba(252,98,3,0.7)] transition hover:bg-accent-bright"
          >
            View more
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
