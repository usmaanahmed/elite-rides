import { Briefcase, CarFront, Luggage, Users } from 'lucide-react'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { formatMoney } from '../../../shared/utils/formatMoney'
import type { FixedPriceVehicle } from '../types/fixedPrice'

type FixedPriceVehiclePickerProps = {
  vehicles: FixedPriceVehicle[]
  selectedVehicleId: string
  // Called when the customer clicks a vehicle
  onSelect: (vehicle: FixedPriceVehicle) => void
}

// A list of vehicles (photo, name, seats, bags and fixed price) where the customer picks one.
// Used on the booking page of city routes, where the vehicle is chosen together with the booking details.
export function FixedPriceVehiclePicker({ vehicles, selectedVehicleId, onSelect }: FixedPriceVehiclePickerProps) {
  return (
    <div role="radiogroup" aria-label="Vehicle" className="space-y-3">
      {vehicles.map((vehicle) => {
        const isSelected = vehicle.vehicleId === selectedVehicleId

        let borderClasses = 'border-line hover:border-ink/30'
        if (isSelected) {
          borderClasses = 'border-accent bg-accent/5 ring-4 ring-accent/10'
        }

        return (
          <button
            key={vehicle.vehicleId}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(vehicle)}
            className={`flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30 ${borderClasses}`}
          >
            <span className="grid h-16 w-24 shrink-0 place-items-center rounded-xl bg-surface-muted p-2">
              {vehicle.imageUrl ? (
                <img src={getFileUrl(vehicle.imageUrl)} alt="" className="max-h-full max-w-full object-contain" />
              ) : (
                <CarFront className="size-7 text-muted/60" strokeWidth={1.25} />
              )}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">{vehicle.vehicleName}</span>
              <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Users aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  {vehicle.passengerCapacity}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Luggage aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  {vehicle.luggageCapacity}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  {vehicle.handLuggageCapacity}
                </span>
              </span>
            </span>

            <span className="shrink-0 text-xl font-semibold tabular-nums">{formatMoney(vehicle.price)}</span>
          </button>
        )
      })}
    </div>
  )
}
