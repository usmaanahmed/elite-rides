import { ArrowUpRight, TicketPercent } from 'lucide-react'
import { Link } from 'react-router'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { ROUTES } from '../../../shared/constants/routes'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import type { CouponSummary } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'

type PromotionsCardProps = {
  coupons: CouponSummary
  // Paid rides in the period, to show what share used a coupon
  totalRides: number
  className?: string
}

type PromotionStatProps = {
  label: string
  value: string
  detail?: string
}

// One number in the top row
function PromotionStat({ label, value, detail }: PromotionStatProps) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[11px] font-medium text-muted">{label}</p>
      <p className="mt-0.5 truncate text-lg font-semibold tracking-tight tabular-nums text-ink">{value}</p>
      {detail && <p className="truncate text-xs text-muted">{detail}</p>}
    </div>
  )
}

// How coupons are used: rides with a coupon, the discount given away, and the most used codes
export function PromotionsCard({ coupons, totalRides, className = '' }: PromotionsCardProps) {
  return (
    <ChartCard
      title="Coupons"
      description="Codes customers use"
      className={className}
      action={
        <Link
          to={ROUTES.coupons}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-soft"
        >
          Manage
          <ArrowUpRight className="size-3.5" strokeWidth={2} />
        </Link>
      }
    >
      <div className="grid grid-cols-3 gap-4">
        <PromotionStat
          label="Coupon rides"
          value={formatCount(coupons.bookingsWithCoupon)}
          detail={`${formatPercent(getShare(coupons.bookingsWithCoupon, totalRides))} of rides`}
        />
        <PromotionStat label="Discount" value={formatPounds(coupons.discountGiven)} />
        <PromotionStat label="Active codes" value={formatCount(coupons.activeCoupons)} />
      </div>

      <div className="mt-5 flex flex-1 flex-col border-t border-line pt-4">
        {coupons.topCoupons.length === 0 ? (
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-dashed border-line p-4">
            <TicketPercent className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
            <p className="text-xs text-muted">No coupon was used on a ride in this period.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {coupons.topCoupons.map((coupon) => (
              <li key={coupon.code} className="flex items-center gap-3">
                <span className="rounded-lg border border-dashed border-accent/40 bg-accent-soft px-2 py-1 font-mono text-xs font-semibold uppercase tracking-wide text-accent-ink">
                  {coupon.code}
                </span>
                <p className="min-w-0 flex-1 truncate text-xs text-muted">
                  {formatCount(coupon.bookings)} {coupon.bookings === 1 ? 'ride' : 'rides'}
                </p>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">−{formatPounds(coupon.discount)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ChartCard>
  )
}
