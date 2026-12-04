import { ArrowRight, Car } from 'lucide-react'
import { useNavigate } from 'react-router'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { ROUTES } from '../../../shared/constants/routes'
import { formatMoney } from '../../../shared/utils/formatMoney'
import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'
import { saveFixedPriceDraft } from '../../fixedPrice/utils/fixedPriceDraftStorage'
import type { PublicCity, PublicCityRoute } from '../types/city'

type CityRouteCardProps = {
  city: PublicCity
  route: PublicCityRoute
}

// How many vehicle photos are shown on the card (the rest are counted as "+2")
const MAX_VEHICLE_PHOTOS = 3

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

// Text next to the vehicle photos, e.g. "3 vehicles"
function getVehiclesText(vehicleCount: number): string {
  if (vehicleCount === 1) {
    return '1 vehicle'
  }
  return vehicleCount + ' vehicles'
}

type VehiclePhotosProps = {
  vehicles: FixedPriceVehicle[]
}

// Small round photos of the route's vehicles, a little on top of each other, with "3 vehicles" next to them
function VehiclePhotos({ vehicles }: VehiclePhotosProps) {
  const shownVehicles = vehicles.slice(0, MAX_VEHICLE_PHOTOS)
  const hiddenCount = vehicles.length - shownVehicles.length

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {shownVehicles.map((vehicle) => (
          <span
            key={vehicle.vehicleId}
            title={vehicle.vehicleName}
            className="grid size-9 place-items-center overflow-hidden rounded-full bg-white ring-2 ring-night-raised"
          >
            {vehicle.imageUrl !== '' ? (
              <img src={getFileUrl(vehicle.imageUrl)} alt="" loading="lazy" className="h-full w-full object-contain" />
            ) : (
              <Car aria-hidden="true" className="size-4 text-night" strokeWidth={1.75} />
            )}
          </span>
        ))}
        {hiddenCount > 0 && (
          <span className="grid size-9 place-items-center rounded-full bg-white/10 text-[11px] font-semibold text-white ring-2 ring-night-raised">
            +{hiddenCount}
          </span>
        )}
      </div>
      <span className="text-xs text-white/55">{getVehiclesText(vehicles.length)}</span>
    </div>
  )
}

// One route as a wide card: the route name, pickup (the city) and drop-off joined by a dashed line,
// the photos of the vehicles on offer, the starting price and "Book now".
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
    <article className="rounded-3xl bg-night-raised p-5 ring-1 ring-white/10 transition duration-500 hover:ring-white/25 sm:p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-stretch sm:justify-between">
        {/* Left side: name, pickup / drop-off and vehicles */}
        <div className="min-w-0 flex-1">
          <h4 className="text-lg font-semibold leading-tight tracking-tight text-white">{route.name}</h4>

          <ol className="mt-5 space-y-4">
            <li className="relative flex gap-3.5">
              {/* Dashed line from the pickup dot down to the drop-off dot */}
              <span
                aria-hidden="true"
                className="absolute -bottom-5 left-[6px] top-5 border-l border-dashed border-white/25"
              />
              <span
                aria-hidden="true"
                className="mt-1 size-[13px] shrink-0 rounded-full border-[3px] border-accent bg-night-raised ring-4 ring-accent/15"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">Pickup</p>
                <p className="mt-0.5 text-sm leading-snug text-white/85">{city.address}</p>
              </div>
            </li>
            <li className="flex gap-3.5">
              <span aria-hidden="true" className="mt-1 size-[13px] shrink-0 rounded-full bg-white ring-4 ring-white/10" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">Drop-off</p>
                <p className="mt-0.5 text-sm leading-snug text-white/85">{route.address}</p>
              </div>
            </li>
          </ol>

          {canBook && (
            <div className="mt-5">
              <VehiclePhotos vehicles={route.vehicles} />
            </div>
          )}
        </div>

        {/* Right side (under the details on phones): starting price and the Book button */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 pt-5 sm:flex-col sm:items-end sm:justify-between sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          {startingPrice > 0 ? (
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">From</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-white tabular-nums">
                {formatMoney(startingPrice)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-white/60">Call for price</p>
          )}

          {canBook && (
            <button
              type="button"
              onClick={bookRoute}
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-accent pl-5 pr-4 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(252,98,3,0.9)] transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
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
      </div>
    </article>
  )
}
