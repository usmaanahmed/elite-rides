import { Briefcase, CarFront, Luggage, PenLine, Users, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { PriceBreakdown } from '../../booking/components/PriceBreakdown'
import type { FixedPriceDraft } from '../types/fixedPrice'

type FixedPriceOrderSummaryProps = {
  draft: FixedPriceDraft
}

type CapacityItemProps = {
  icon: LucideIcon
  value: number
  label: string
}

// One capacity: a round icon, the number, and a small label underneath
function CapacityItem({ icon: Icon, value, label }: CapacityItemProps) {
  return (
    <li className="flex flex-col items-center gap-1 rounded-2xl bg-surface-muted px-2 py-3 text-center">
      <Icon aria-hidden="true" className="size-5 text-accent-ink" strokeWidth={1.75} />
      <span className="text-lg font-semibold leading-none tabular-nums">{value}</span>
      <span className="text-[11px] text-muted">{label}</span>
    </li>
  )
}

// The right-hand column of the fixed price booking page: the chosen vehicle and its fixed price
export function FixedPriceOrderSummary({ draft }: FixedPriceOrderSummaryProps) {
  const vehicle = draft.vehicle
  const priceLines = [{ label: `${draft.sourceName} fixed price (${vehicle.vehicleName})`, amount: vehicle.price }]

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface p-5 text-ink shadow-[0_24px_60px_-32px_rgba(0,0,0,0.7)] ring-1 ring-black/5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-ink">Your vehicle</p>
            <p className="mt-1 text-base font-semibold">{vehicle.vehicleName}</p>
            <p className="text-sm text-muted">{draft.sourceName}</p>
          </div>
          <Link
            to={draft.backLink}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink transition hover:border-ink/30 hover:bg-surface-muted"
          >
            <PenLine className="size-3.5" strokeWidth={2} />
            Change
          </Link>
        </div>

        {/* overflow-hidden + max-h/max-w keep a big car photo inside the grey box */}
        <div className="mt-4 flex h-32 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-surface-muted to-[#eceef2] p-3">
          {vehicle.imageUrl ? (
            <img
              src={getFileUrl(vehicle.imageUrl)}
              alt=""
              className="max-h-full max-w-full object-contain drop-shadow-[0_10px_14px_rgba(13,16,23,0.18)]"
            />
          ) : (
            <CarFront className="size-10 text-muted/60" strokeWidth={1.25} />
          )}
        </div>
        {vehicle.description && <p className="mt-3 text-sm leading-relaxed text-muted">{vehicle.description}</p>}

        {/* Capacity: one icon, number and label for each of passengers, large bags and hand bags */}
        <ul className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
          <CapacityItem icon={Users} value={vehicle.passengerCapacity} label="Passengers" />
          <CapacityItem icon={Luggage} value={vehicle.luggageCapacity} label="Large bags" />
          <CapacityItem icon={Briefcase} value={vehicle.handLuggageCapacity} label="Hand bags" />
        </ul>
      </div>

      <div className="rounded-3xl bg-surface p-5 text-ink sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-ink">Your price</p>
        <div className="mt-3">
          <PriceBreakdown lines={priceLines} total={vehicle.price} />
        </div>
      </div>
    </div>
  )
}
