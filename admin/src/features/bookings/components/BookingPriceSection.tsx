import { Receipt } from 'lucide-react'
import type { Booking } from '../types/booking'
import { formatFare } from '../utils/formatBookingValues'
import { BookingSection } from './BookingSection'

type BookingPriceSectionProps = {
  booking: Booking
}

// How much of the total is paid, from 0 to 100
function getPaidPercent(booking: Booking): number {
  if (booking.total <= 0) {
    return 0
  }
  const percent = Math.round((booking.amountPaid / booking.total) * 100)
  return Math.min(100, percent)
}

// 12.5 → "£12.50", and −5 → "−£5.00" (discounts are negative)
function formatPriceLine(amount: number): string {
  if (amount < 0) {
    return `−${formatFare(Math.abs(amount))}`
  }
  return formatFare(amount)
}

// Every line of the price, the total, and a bar showing how much has been paid
export function BookingPriceSection({ booking }: BookingPriceSectionProps) {
  const paidPercent = getPaidPercent(booking)

  let balanceClasses = 'text-ink'
  if (booking.balanceDue > 0) {
    balanceClasses = 'text-accent-ink'
  }

  return (
    <BookingSection title="Price breakdown" icon={Receipt}>
      <ul className="space-y-2 text-sm">
        {booking.priceLines.map((line, index) => {
          // Discounts show in green
          let amountClasses = 'text-ink'
          if (line.amount < 0) {
            amountClasses = 'text-success'
          }
          return (
            <li key={index} className="flex justify-between gap-3">
              <span className="text-muted">{line.label}</span>
              <span className={`shrink-0 tabular-nums ${amountClasses}`}>{formatPriceLine(line.amount)}</span>
            </li>
          )
        })}
      </ul>

      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-dashed border-line pt-3">
        <span className="text-sm font-semibold text-ink">Total</span>
        <span className="text-lg font-semibold tabular-nums text-ink">{formatFare(booking.total)}</span>
      </div>

      <div className="mt-4 rounded-xl bg-surface-muted p-3 ring-1 ring-inset ring-line">
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">Paid ({paidPercent}%)</span>
          <span className="font-semibold tabular-nums text-ink">{formatFare(booking.amountPaid)}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Amount paid"
          aria-valuenow={paidPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${paidPercent}%` }} />
        </div>
        <div className="mt-2 flex justify-between gap-3 text-xs">
          <span className="text-muted">Balance due</span>
          <span className={`font-semibold tabular-nums ${balanceClasses}`}>{formatFare(booking.balanceDue)}</span>
        </div>
      </div>
    </BookingSection>
  )
}
