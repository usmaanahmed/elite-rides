import { Briefcase, Luggage, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PublicVehicle } from '../types/publicApi'

type VehicleCapacityListProps = {
  vehicle: PublicVehicle
}

// Three boxes in a row under the vehicle name: passengers, large bags and hand bags
export function VehicleCapacityList({ vehicle }: VehicleCapacityListProps) {
  return (
    <dl className="mt-5 grid grid-cols-3 divide-x divide-white/8 rounded-2xl bg-white/3 ring-1 ring-white/8">
      <CapacityItem icon={Users} label="Passengers" value={vehicle.passengerCapacity} />
      <CapacityItem icon={Luggage} label="Large bags" value={vehicle.luggageCapacity} />
      <CapacityItem icon={Briefcase} label="Hand bags" value={vehicle.handLuggageCapacity} />
    </dl>
  )
}

type CapacityItemProps = {
  icon: LucideIcon
  label: string
  value: number
}

// One box, e.g. "Passengers / 4"
function CapacityItem({ icon, label, value }: CapacityItemProps) {
  const Icon = icon

  return (
    <div className="px-3 py-3 sm:px-4">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">{label}</dt>
      <dd className="mt-1 flex items-center gap-2 text-lg font-semibold tabular-nums text-white">
        <Icon className="size-4 shrink-0 text-accent-bright" strokeWidth={1.75} />
        {value}
      </dd>
    </div>
  )
}
