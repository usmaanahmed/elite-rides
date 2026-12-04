import { ArrowRight, MapPin } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ROUTES } from '../../../shared/constants/routes'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { saveFixedPriceDraft } from '../../fixedPrice/utils/fixedPriceDraftStorage'
import type { PublicCity, PublicCityRoute } from '../types/city'

type CityRouteCardProps = {
  city: PublicCity
  route: PublicCityRoute
}

// The lowest price of the vehicles on the route (0 when no vehicle has a price)
function getStartingPrice(route: PublicCityRoute): number {
  let lowestPrice = 0
  for (const vehicle of route.vehicles) {
    if (lowestPrice === 0 || vehicle.price < lowestPrice) {
      lowestPrice = vehicle.price
    }
  }
  return lowestPrice
}

// One route as a card: the city (pickup), the drop-off location and the starting price.
// "Book now" remembers the route and opens the booking page, where the pickup and drop-off
// are already filled in and the customer only picks a vehicle and adds the booking details.
export function CityRouteCard({ city, route }: CityRouteCardProps) {
  const navigate = useNavigate()
  const startingPrice = getStartingPrice(route)
  const canBook = route.vehicles.length > 0

  function bookRoute(): void {
    saveFixedPriceDraft({
      sourceType: 'cityRoute',
      sourceId: route.id,
      sourceName: route.name,
      backLink: '/#cities',
      // The booking page starts with the first vehicle and lets the customer change it
      vehicle: route.vehicles[0],
      vehicleOptions: route.vehicles,
      fixedPickup: city.address,
      fixedDropoff: route.address,
    })
    navigate(ROUTES.fixedPriceBooking)
  }

  return (
    <article className="flex flex-col rounded-3xl bg-night-raised p-5 ring-1 ring-white/10 transition duration-500 hover:-translate-y-1 hover:ring-white/25">
      <h3 className="text-lg font-semibold leading-tight tracking-tight text-white">{route.name}</h3>

      <ul className="mt-4 space-y-2.5 text-sm text-white/65">
        <li className="flex items-start gap-2.5">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-bright" strokeWidth={1.75} />
          <span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">Pickup</span>
            {city.address}
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/50" strokeWidth={1.75} />
          <span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">Drop-off</span>
            {route.address}
          </span>
        </li>
      </ul>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/15 pt-4">
        {startingPrice > 0 ? (
          <p className="text-xs text-white/60">
            From <span className="text-lg font-semibold text-white">{formatMoney(startingPrice)}</span>
          </p>
        ) : (
          <span className="text-xs text-white/60">Call for price</span>
        )}
        {canBook && (
          <button
            type="button"
            onClick={bookRoute}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-accent pl-5 pr-4 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(252,98,3,0.9)] transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
          >
            Book now
            <span className="sr-only"> {route.name}</span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </button>
        )}
      </div>
    </article>
  )
}
