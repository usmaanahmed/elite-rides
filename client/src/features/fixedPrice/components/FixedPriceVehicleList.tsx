import { useNavigate } from 'react-router'
import { COMPANY } from '../../../shared/constants/company'
import { ROUTES } from '../../../shared/constants/routes'
import type { FixedPriceSourceType, FixedPriceVehicle } from '../types/fixedPrice'
import { saveFixedPriceDraft } from '../utils/fixedPriceDraftStorage'
import { FixedPriceVehicleCard } from './FixedPriceVehicleCard'

type FixedPriceVehicleListProps = {
  sourceType: FixedPriceSourceType
  sourceId: string
  sourceName: string
  // This page's own link, so the booking page can send the customer back to choose another vehicle
  backLink: string
  vehicles: FixedPriceVehicle[]
  // Airport routes: the airport name (fixed pickup) and the route's area (drop-off must be inside it)
  fixedPickup?: string
  // The airport's area: when set, the pickup must be chosen inside it
  pickupArea?: string
  dropoffArea?: string
  // Events: the drop-off is fixed to the event address, and the customer can change the vehicle on the booking page
  fixedDropoff?: string
  // Events: the pickup typed on the event page (fills the pickup box on the booking page)
  startingPickup?: string
  // id of the section, only needed when one page shows several lists (e.g. the routes of an airport)
  sectionId?: string
}

// The "Choose your vehicle" section used by every page with fixed prices (airport, station…).
// "Select" remembers the place and the vehicle, then opens the generic fixed price booking page.
export function FixedPriceVehicleList({
  sourceType,
  sourceId,
  sourceName,
  backLink,
  vehicles,
  fixedPickup = '',
  pickupArea = '',
  dropoffArea = '',
  fixedDropoff = '',
  startingPickup = '',
  sectionId = 'fixed-price-vehicles',
}: FixedPriceVehicleListProps) {
  const navigate = useNavigate()
  const headingId = sectionId + '-heading'

  function selectVehicle(vehicle: FixedPriceVehicle): void {
    saveFixedPriceDraft({
      sourceType: sourceType,
      sourceId: sourceId,
      sourceName: sourceName,
      backLink: backLink,
      vehicle: vehicle,
      fixedPickup: fixedPickup,
      pickupArea: pickupArea,
      dropoffArea: dropoffArea,
      fixedDropoff: fixedDropoff,
      startingPickup: startingPickup,
      vehicleOptions: fixedDropoff !== '' ? vehicles : undefined,
    })
    navigate(ROUTES.fixedPriceBooking)
  }

  return (
    <section id={sectionId} aria-labelledby={headingId} className="scroll-mt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-bright">Fixed fares</p>
      <h2 id={headingId} className="mt-2.5 text-2xl font-semibold tracking-[-0.02em] text-white sm:text-[28px]">
        Choose your vehicle
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-white/55 sm:text-[15px]">
        Prices for transfers to and from {sourceName}. The price you see is the price you pay.
      </p>

      {vehicles.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white/3 p-6 text-sm text-white/60 ring-1 ring-white/10">
          Prices for this transfer are on request.{' '}
          <a href={COMPANY.phoneLink} className="font-semibold text-accent-bright transition-colors hover:text-white">
            Call {COMPANY.phoneDisplay}
          </a>{' '}
          and we'll give you a fixed price.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {vehicles.map((vehicle) => (
            <FixedPriceVehicleCard key={vehicle.vehicleId} vehicle={vehicle} onSelect={selectVehicle} />
          ))}
        </div>
      )}
    </section>
  )
}
