import { useNavigate } from 'react-router'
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
    })
    navigate(ROUTES.fixedPriceBooking)
  }

  return (
    <section id={sectionId} aria-labelledby={headingId} className="scroll-mt-8">
      <h2 id={headingId} className="text-2xl font-semibold tracking-tight text-white">
        Choose your vehicle
      </h2>
      <p className="mt-2 text-sm text-white/55">Fixed prices for transfers to and from {sourceName}.</p>

      {vehicles.length === 0 ? (
        <p className="mt-5 text-base text-white/50">Call us for prices of transfers from here.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {vehicles.map((vehicle) => (
            <FixedPriceVehicleCard key={vehicle.vehicleId} vehicle={vehicle} onSelect={selectVehicle} />
          ))}
        </div>
      )}
    </section>
  )
}
