import { CarFront, PenLine } from 'lucide-react'
import { Link } from 'react-router'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { PriceBreakdown } from '../../booking/components/PriceBreakdown'
import type { FixedPriceDraft } from '../types/fixedPrice'

type FixedPriceOrderSummaryProps = {
  draft: FixedPriceDraft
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
        <p className="mt-3 text-xs font-medium text-muted">
          Up to {vehicle.passengerCapacity} passengers, {vehicle.luggageCapacity} large bags and{' '}
          {vehicle.handLuggageCapacity} hand bags
        </p>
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
