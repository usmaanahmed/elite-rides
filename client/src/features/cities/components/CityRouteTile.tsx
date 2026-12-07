import { ArrowRight, Car, Route } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { ROUTES } from '../../../shared/constants/routes'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { saveFixedPriceDraft } from '../../fixedPrice/utils/fixedPriceDraftStorage'
import type { PublicCity, PublicCityRoute } from '../types/city'
import { buildCityRouteLink } from '../utils/buildCityRouteLink'
import { getRouteStartingPrice } from '../utils/getRouteStartingPrice'

type CityRouteTileProps = {
  city: PublicCity
  route: PublicCityRoute
}

// How many vehicle photos are shown on the card (the rest are counted as "+2")
const MAX_VEHICLE_PHOTOS = 3

// Text next to the vehicle photos, e.g. "3 vehicles"
function getVehiclesText(vehicleCount: number): string {
  if (vehicleCount === 1) {
    return '1 vehicle'
  }
  return vehicleCount + ' vehicles'
}

// The top of the card: the route's first photo, or a map-style panel when the route has no photo
function RouteCover({ route }: { route: PublicCityRoute }) {
  const imageUrls = route.imageUrls || []

  if (imageUrls.length > 0) {
    return (
      <img
        src={getFileUrl(imageUrls[0])}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-1200 ease-out group-hover:scale-105"
      />
    )
  }

  return (
    <div aria-hidden="true" className="relative h-full w-full bg-night">
      <div className="map-grid absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[60px]" />
      <Route
        className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 text-white/15"
        strokeWidth={1}
      />
    </div>
  )
}

// Small round photos of the route's vehicles, a little on top of each other
function VehiclePhotos({ route }: { route: PublicCityRoute }) {
  const shownVehicles = route.vehicles.slice(0, MAX_VEHICLE_PHOTOS)
  const hiddenCount = route.vehicles.length - shownVehicles.length

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {shownVehicles.map((vehicle) => (
          <span
            key={vehicle.vehicleId}
            title={vehicle.vehicleName}
            className="grid size-8 place-items-center overflow-hidden rounded-full bg-white ring-2 ring-night-raised"
          >
            {vehicle.imageUrl !== '' ? (
              <img src={getFileUrl(vehicle.imageUrl)} alt="" loading="lazy" className="h-full w-full object-contain" />
            ) : (
              <Car aria-hidden="true" className="size-4 text-night" strokeWidth={1.75} />
            )}
          </span>
        ))}
        {hiddenCount > 0 && (
          <span className="grid size-8 place-items-center rounded-full bg-white/10 text-[10px] font-semibold text-white ring-2 ring-night-raised">
            +{hiddenCount}
          </span>
        )}
      </div>
      <span className="text-xs text-white/55">{getVehiclesText(route.vehicles.length)}</span>
    </div>
  )
}

// One route as a card: cover on top, then the route name, pickup / drop-off, vehicles, price and "Book now".
// "Book now" remembers the route and opens the booking page, where the pickup and drop-off
// are already filled in and the customer only picks a vehicle and adds the booking details.
export function CityRouteTile({ city, route }: CityRouteTileProps) {
  const navigate = useNavigate()
  const startingPrice = getRouteStartingPrice(route)
  const canBook = route.vehicles.length > 0

  function bookRoute(): void {
    saveFixedPriceDraft({
      sourceType: 'cityRoute',
      sourceId: route.id,
      sourceName: route.name,
      backLink: buildCityRouteLink(route.id),
      // The booking page starts with the first vehicle and lets the customer change it
      vehicle: route.vehicles[0],
      vehicleOptions: route.vehicles,
      fixedPickup: city.address,
      fixedDropoff: route.address,
    })
    navigate(ROUTES.fixedPriceBooking)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-night-raised shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition duration-500 ease-out hover:-translate-y-1 hover:ring-white/25">
      {/* Cover */}
      <Link
        to={buildCityRouteLink(route.id)}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block h-40 overflow-hidden"
      >
        <RouteCover route={route} />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-night-raised via-transparent to-night/20" />
        <span className="absolute left-4 top-4 max-w-[70%] truncate rounded-full bg-night/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15 backdrop-blur-md">
          {city.name}
        </span>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-lg font-semibold leading-snug tracking-tight text-white">
          <Link to={buildCityRouteLink(route.id)} className="transition-colors hover:text-accent-bright">
            {route.name}
          </Link>
        </h3>

        <ol className="mt-4 space-y-3">
          <li className="relative flex gap-3">
            <span
              aria-hidden="true"
              className="absolute -bottom-4 left-[5px] top-4 border-l border-dashed border-white/25"
            />
            <span
              aria-hidden="true"
              className="mt-1 size-[11px] shrink-0 rounded-full border-[3px] border-accent bg-night-raised"
            />
            <p className="min-w-0 truncate text-sm text-white/80">{city.address}</p>
          </li>
          <li className="flex gap-3">
            <span aria-hidden="true" className="mt-1 size-[11px] shrink-0 rounded-full bg-white" />
            <p className="min-w-0 truncate text-sm text-white/80">{route.address}</p>
          </li>
        </ol>

        {canBook && (
          <div className="mt-4">
            <VehiclePhotos route={route} />
          </div>
        )}

        {/* mt-auto keeps the price and button at the bottom, so every card in a row lines up */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          {startingPrice > 0 ? (
            <p className="text-xs text-white/55">
              From <span className="text-xl font-semibold text-white tabular-nums">{formatMoney(startingPrice)}</span>
            </p>
          ) : (
            <span className="text-sm text-white/60">Call for price</span>
          )}

          {canBook && (
            <button
              type="button"
              onClick={bookRoute}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent pl-5 pr-4 text-sm font-semibold text-white transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
            >
              Book now
              <span className="sr-only"> {route.name}</span>
              <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
