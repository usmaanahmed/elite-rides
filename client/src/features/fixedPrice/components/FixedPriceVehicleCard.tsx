import { Briefcase, CarFront, Luggage, Users } from 'lucide-react'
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
export function FixedPriceVehicleCard({ vehicle, onSelect }: FixedPriceVehicleCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl bg-surface p-4 text-ink shadow-[0_24px_60px_-32px_rgba(0,0,0,0.7)] sm:flex-row sm:items-center sm:p-5">
      {/* Vehicle photo on a soft grey panel */}
      <div className="grid h-32 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-surface-muted to-[#eceef2] p-3 sm:h-28 sm:w-48">
        {vehicle.imageUrl ? (
          <img
            src={getFileUrl(vehicle.imageUrl)}
            alt={vehicle.vehicleName}
            loading="lazy"
            className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(13,16,23,0.18)]"
          />
        ) : (
          <CarFront className="size-10 text-muted/60" strokeWidth={1.25} />
        )}
      </div>

      {/* Name, description and capacity */}
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-semibold tracking-tight">{vehicle.vehicleName}</h3>
        {vehicle.description && <p className="mt-1 text-sm leading-relaxed text-muted">{vehicle.description}</p>}
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-ink/80">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 ring-1 ring-line">
            <Users aria-hidden="true" className="size-3.5 text-muted" strokeWidth={2} />
            {vehicle.passengerCapacity} passengers
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 ring-1 ring-line">
            <Luggage aria-hidden="true" className="size-3.5 text-muted" strokeWidth={2} />
            {vehicle.luggageCapacity} large bags
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 ring-1 ring-line">
            <Briefcase aria-hidden="true" className="size-3.5 text-muted" strokeWidth={2} />
            {vehicle.handLuggageCapacity} hand bags
          </span>
        </div>
      </div>

      {/* Price and the Select button */}
      <div className="flex items-center justify-between gap-4 border-t border-line pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Fixed price</p>
          <p className="text-2xl font-semibold tabular-nums">{formatMoney(vehicle.price)}</p>
        </div>
        <button
          type="button"
          onClick={() => onSelect(vehicle)}
          className="inline-flex h-10 min-w-28 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(252,98,3,0.9)] transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
        >
          Select
          <span className="sr-only"> {vehicle.vehicleName}</span>
        </button>
      </div>
    </article>
  )
}
