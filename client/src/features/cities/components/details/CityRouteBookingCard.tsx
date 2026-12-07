import { ArrowRight, Check, Phone } from 'lucide-react'
import { COMPANY } from '../../../../shared/constants/company'
import { formatMoney } from '../../../../shared/utils/formatMoney'

type CityRouteBookingCardProps = {
  cityName: string
  // Lowest vehicle price on the route (0 = no price set, "call us")
  startingPrice: number
}

// What comes with every city to city transfer
const BOOKING_POINTS: string[] = [
  'Fixed fare, agreed before you book',
  'Door to door, no hidden extras',
  'Free waiting time and flight / train tracking',
  'Licensed, professional drivers',
]

// Card next to the route details (stays in view while scrolling on wide screens):
// the starting price, what comes with the transfer, a button that jumps to the vehicles and the phone number
export function CityRouteBookingCard({ cityName, startingPrice }: CityRouteBookingCardProps) {
  return (
    <div className="relative isolate overflow-hidden rounded-[28px] bg-night-raised p-6 shadow-[0_30px_70px_-35px_rgba(0,0,0,0.95)] ring-1 ring-white/10 sm:p-8">
      {/* Warm glow in the top corner (decoration only) */}
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 -z-10 size-64 rounded-full bg-accent/20 blur-[80px]"
      />

      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">City to city</p>
      <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-white">
        Travelling from {cityName}?
      </h2>

      {startingPrice > 0 ? (
        <p className="mt-4 text-sm text-white/55">
          Fixed fares from{' '}
          <span className="text-3xl font-semibold tabular-nums tracking-tight text-white">
            {formatMoney(startingPrice)}
          </span>
        </p>
      ) : (
        <p className="mt-4 text-sm text-white/55">Call us for a fixed price on this route.</p>
      )}

      <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
        {BOOKING_POINTS.map((point) => (
          <li key={point} className="flex items-start gap-3 text-sm text-white/80">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent/15 text-accent-bright">
              <Check aria-hidden="true" className="size-3" strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>

      {/* Jumps down to the vehicles with their fixed prices on this page */}
      <a
        href="#fixed-price-vehicles"
        className="group mt-8 flex h-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white shadow-[0_14px_34px_-12px_rgba(252,98,3,0.7)] transition hover:bg-accent-bright"
      >
        See vehicles and prices
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
          strokeWidth={2}
        />
      </a>

      <a
        href={COMPANY.phoneLink}
        className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold text-white/70 transition-colors hover:text-white"
      >
        <Phone aria-hidden="true" className="size-4 text-accent" strokeWidth={2} />
        Or call {COMPANY.phoneDisplay}
      </a>
    </div>
  )
}
