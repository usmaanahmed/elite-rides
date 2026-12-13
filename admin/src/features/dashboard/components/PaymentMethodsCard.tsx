import { CircleCheck, CreditCard } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import { PAYMENT_METHOD_LABELS } from '../../bookings/constants/paymentMethods'
import type { PaymentMethod } from '../../bookings/types/booking'
import type { DashboardKpis, PaymentMethodStat } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'

type PaymentMethodsCardProps = {
  paymentMethods: PaymentMethodStat[]
  // The period's numbers, for the money collected so far
  kpis: DashboardKpis
  className?: string
}

// Each payment method keeps the same colour everywhere (the two chart colours)
const METHOD_COLOUR_CLASSES: Record<PaymentMethod, string> = {
  pay_card: 'bg-chart-1',
  pay_cash: 'bg-chart-2',
}

// Card vs pay-in-car: how customers pay, and how much of the money has come in so far
export function PaymentMethodsCard({ paymentMethods, kpis, className = '' }: PaymentMethodsCardProps) {
  let totalBookings = 0
  for (const item of paymentMethods) {
    totalBookings = totalBookings + item.bookings
  }

  if (totalBookings === 0) {
    return (
      <ChartCard title="Payments" description="How customers pay and what has come in" className={className}>
        <CardEmptyState icon={CreditCard} title="No payments yet" description="Paid and unpaid bookings will show here." />
      </ChartCard>
    )
  }

  const cardStat = paymentMethods.find((item) => item.method === 'pay_card')
  let cardShare = 0
  if (cardStat) {
    cardShare = getShare(cardStat.bookings, totalBookings)
  }

  return (
    <ChartCard title="Payments" description="How customers pay and what has come in" className={className}>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">{formatPercent(cardShare)}</p>
        <p className="text-xs text-muted">of bookings paid by card</p>
      </div>

      {/* The split bar. The 2px gap between the parts keeps them apart. */}
      <div className="mt-4 flex h-2.5 gap-0.5" role="img" aria-label="Share of bookings by payment method">
        {paymentMethods.map((item) => (
          <div
            key={item.method}
            className={`h-full rounded-[3px] transition-[width] duration-500 ease-out ${METHOD_COLOUR_CLASSES[item.method]}`}
            style={{ width: `${getShare(item.bookings, totalBookings) * 100}%` }}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-3.5">
        {paymentMethods.map((item) => (
          <li key={item.method} className="flex items-center gap-3">
            <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-[3px] ${METHOD_COLOUR_CLASSES[item.method]}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{PAYMENT_METHOD_LABELS[item.method]}</p>
              <p className="text-xs tabular-nums text-muted">
                {formatCount(item.bookings)} bookings · {formatPercent(getShare(item.bookings, totalBookings))}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold tabular-nums text-ink">{formatPounds(item.revenue)}</p>
              <p className="text-xs tabular-nums text-muted">{formatPounds(item.collected)} collected</p>
            </div>
          </li>
        ))}
      </ul>

      {/* How much of the period's revenue has actually been paid. mt-auto keeps it at the bottom. */}
      <div className="mt-auto pt-5">
        <div className="rounded-xl border border-line bg-surface-muted p-3.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <p className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <CircleCheck className="size-3.5 text-success" strokeWidth={2.25} />
              Collected {formatPercent(kpis.collectionRate)}
            </p>
            <p className="tabular-nums text-muted">
              {formatPounds(kpis.collected)} of {formatPounds(kpis.revenue)}
            </p>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink/6">
            <div
              className="h-full rounded-full bg-success transition-[width] duration-500 ease-out"
              style={{ width: `${Math.min(kpis.collectionRate, 1) * 100}%` }}
            />
          </div>
          {kpis.outstanding > 0 && (
            <p className="mt-2.5 text-xs text-muted">
              <span className="font-semibold tabular-nums text-ink">{formatPounds(kpis.outstanding)}</span> still to
              collect
            </p>
          )}
        </div>
      </div>
    </ChartCard>
  )
}
