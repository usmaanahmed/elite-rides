import { ArrowRight, Check, Phone } from 'lucide-react'
import { COMPANY } from '../../../../shared/constants/company'
import { formatMoney } from '../../../../shared/utils/formatMoney'
import { AIRPORT_BOOKING_POINTS } from '../../constants/airportBookingPoints'
import { RouteJourneyStops } from './RouteJourneyStops'

type AirportRouteSummaryCardProps = {
  airportName: string
  dropoffArea: string
  // Price of the cheapest vehicle (0 = no prices yet, so the card asks the customer to call)
  startingPrice: number
  // Part of the page the main button jumps to (the vehicle list)
  vehiclesHref: string
}

// Booking card next to the route details (stays in view while scrolling on wide screens):
// the journey, the starting price, a button to the vehicles, what's included and the phone number
export function AirportRouteSummaryCard({ airportName, dropoffArea, startingPrice, vehiclesHref }: AirportRouteSummaryCardProps) {
  const hasPrices = startingPrice > 0

  return (
    <div className="overflow-hidden rounded-[28px] bg-night-raised shadow-[0_30px_70px_-35px_rgba(0,0,0,0.95)] ring-1 ring-white/10">
      <div className="relative isolate p-6 sm:p-7">
        {/* Warm glow in the top corner (decoration only) */}
        <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 size-64 rounded-full bg-accent/18 blur-[80px]" />

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">Your transfer</p>
        <div className="mt-5">
          <RouteJourneyStops pickup={airportName} dropoff={dropoffArea} />
        </div>

        {/* Starting price */}
        <div className="mt-7 border-t border-white/10 pt-6">
          {hasPrices ? (
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-white/50">Fixed fare from</p>
                <p className="mt-1 text-4xl font-semibold tracking-tight text-white tabular-nums">
                  {formatMoney(startingPrice)}
                </p>
              </div>
              <p className="pb-1.5 text-right text-xs leading-relaxed text-white/45">
                Per vehicle,
                <br />
                not per person
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-medium text-white/50">Fixed fare</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-white">Price on request</p>
            </div>
          )}
        </div>

        {/* Main button: jumps to the vehicles, or calls us when there are no prices yet */}
        {hasPrices ? (
          <a
            href={vehiclesHref}
            className="group mt-6 flex h-13 items-center justify-center gap-2 rounded-full bg-accent text-[15px] font-semibold text-white shadow-[0_14px_34px_-12px_rgba(252,98,3,0.7)] transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
          >
            Choose your vehicle
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>
        ) : (
          <a
            href={COMPANY.phoneLink}
            className="mt-6 flex h-13 items-center justify-center gap-2 rounded-full bg-accent text-[15px] font-semibold text-white transition hover:bg-accent-bright focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
          >
            <Phone aria-hidden="true" className="size-4" strokeWidth={2} />
            Call for a price
          </a>
        )}

        <ul className="mt-7 space-y-3">
          {AIRPORT_BOOKING_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3 text-sm text-white/75">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent/15 text-accent-bright">
                <Check aria-hidden="true" className="size-3" strokeWidth={3} />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      {/* Help line at the bottom of the card */}
      <div className="flex items-center gap-3.5 border-t border-white/10 bg-white/2 px-6 py-4 sm:px-7">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/5 text-accent ring-1 ring-white/10">
          <Phone aria-hidden="true" className="size-4" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-white/45">Questions before you book?</p>
          <a href={COMPANY.phoneLink} className="text-sm font-semibold text-white transition-colors hover:text-accent-bright">
            {COMPANY.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  )
}
