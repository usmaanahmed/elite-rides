import { formatMoney } from '../../../shared/utils/formatMoney'
import type { ConfirmedBooking } from '../types/publicApi'
import { getPaymentText } from '../utils/getPaymentText'
import { PriceBreakdown } from './PriceBreakdown'

type ConfirmationPaymentCardProps = {
  booking: ConfirmedBooking
}

// White card with the total fare, a payment status pill and every line of the price
export function ConfirmationPaymentCard({ booking }: ConfirmationPaymentCardProps) {
  const paymentText = getPaymentText(booking)

  // Green pill when paid, orange when there is still something to pay
  let pillClasses = 'bg-accent-soft text-accent-ink ring-accent/20'
  let dotClasses = 'bg-accent'
  if (paymentText.isPaid) {
    pillClasses = 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
    dotClasses = 'bg-emerald-500'
  }

  return (
    <article className="rounded-[28px] bg-surface p-6 text-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] ring-1 ring-black/5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-ink">Total fare</p>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${pillClasses}`}
        >
          <span aria-hidden="true" className={`size-1.5 rounded-full ${dotClasses}`} />
          {paymentText.label}
        </span>
      </div>

      <p className="mt-3 text-4xl font-semibold tracking-[-0.03em] tabular-nums">{formatMoney(booking.total)}</p>
      <p className="mt-1 text-sm text-muted">{paymentText.detail}</p>

      <div className="mt-6 rounded-2xl bg-surface-muted px-4 pb-4 pt-1 ring-1 ring-line">
        <PriceBreakdown lines={booking.priceLines} total={booking.total} />
      </div>
    </article>
  )
}
