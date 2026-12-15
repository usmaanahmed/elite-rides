import { ArrowRight, Briefcase, CarFront, Luggage, Users, type LucideIcon } from 'lucide-react'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { formatMoney } from '../../../shared/utils/formatMoney'
import type { FixedPriceVehicle } from '../types/fixedPrice'

type FixedPriceVehicleCardProps = {
  vehicle: FixedPriceVehicle
  // Called when the customer clicks "Select"
  onSelect: (vehicle: FixedPriceVehicle) => void
}

// One vehicle with its full details (photo, name, description, seats and bags), its fixed price
// and a "Select" button that starts the booking. Used on every page that has fixed prices (e.g. airports).
// Wide screens: photo | details | price in one row. Phones: photo on top, price and button at the bottom.
export function FixedPriceVehicleCard({ vehicle, onSelect }: FixedPriceVehicleCardProps) {
  return (
    <article className="group grid gap-5 rounded-3xl bg-white/3 p-4 ring-1 ring-white/10 transition duration-300 hover:bg-white/5 hover:ring-white/20 sm:grid-cols-[200px_minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:p-5">
      {/* Vehicle photo on a soft lit panel */}
      {/* Phones: the panel grows with the photo so nothing is cut. Wide screens: fixed height panel. */}
      <div className="relative flex items-center justify-center overflow-hidden rounded-2xl bg-linear-to-b from-white/8 to-white/2 p-4 sm:h-32 sm:p-3">
        <div aria-hidden="true" className="absolute inset-x-6 bottom-3 h-6 rounded-full bg-black/50 blur-xl" />
        {vehicle.imageUrl ? (
          <img
            src={getFileUrl(vehicle.imageUrl)}
            alt={vehicle.vehicleName}
            loading="lazy"
            className="relative h-auto max-h-44 w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04] sm:h-full sm:max-h-full"
          />
        ) : (
          <CarFront aria-hidden="true" className="relative size-12 text-white/25" strokeWidth={1.25} />
        )}
      </div>

      {/* Name, description and capacity */}
      <div className="min-w-0">
        <h3 className="text-lg font-semibold tracking-tight text-white">{vehicle.vehicleName}</h3>
        {vehicle.description && <p className="mt-1.5 text-sm leading-relaxed text-white/55">{vehicle.description}</p>}
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <CapacityItem icon={Users} amount={vehicle.passengerCapacity} label="passengers" />
          <CapacityItem icon={Luggage} amount={vehicle.luggageCapacity} label="large bags" />
          <CapacityItem icon={Briefcase} amount={vehicle.handLuggageCapacity} label="hand bags" />
        </ul>
      </div>

      {/* Price and the Select button */}
      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:py-2 sm:pl-6 sm:pt-2">
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Fixed price</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight text-white tabular-nums">{formatMoney(vehicle.price)}</p>
        </div>
        <button
          type="button"
          onClick={() => onSelect(vehicle)}
          className="inline-flex h-11 min-w-32 items-center justify-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(252,98,3,0.9)] transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
        >
          Select
          <span className="sr-only"> {vehicle.vehicleName}</span>
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
        </button>
      </div>
    </article>
  )
}

type CapacityItemProps = {
  icon: LucideIcon
  amount: number
  label: string
}

// One capacity line under the vehicle name, e.g. "4 passengers"
function CapacityItem({ icon: Icon, amount, label }: CapacityItemProps) {
  return (
    <li className="inline-flex items-center gap-2 text-sm text-white/70">
      <Icon aria-hidden="true" className="size-4 text-accent-bright" strokeWidth={1.75} />
      <span>
        <span className="font-semibold text-white">{amount}</span> {label}
      </span>
    </li>
  )
}
