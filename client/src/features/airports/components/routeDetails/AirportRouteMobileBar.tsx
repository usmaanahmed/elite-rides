import { Phone } from 'lucide-react'
import { COMPANY } from '../../../../shared/constants/company'
import { formatMoney } from '../../../../shared/utils/formatMoney'

type AirportRouteMobileBarProps = {
  // Price of the cheapest vehicle (0 = no prices yet, so the button calls us)
  startingPrice: number
  // Part of the page the button jumps to (the vehicle list)
  vehiclesHref: string
}

// Bar stuck to the bottom of the screen on phones and tablets: the starting price and a button
// to the vehicles. Hidden on wide screens, where the booking card is always visible instead.
// z-20 keeps it under the header (z-30), so the mobile menu still opens above it.
export function AirportRouteMobileBar({ startingPrice, vehiclesHref }: AirportRouteMobileBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-night/85 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        {startingPrice > 0 ? (
          <>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Fixed fare from</p>
              <p className="text-xl font-semibold text-white tabular-nums">{formatMoney(startingPrice)}</p>
            </div>
            <a
              href={vehiclesHref}
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(252,98,3,0.9)] transition hover:bg-accent-bright"
            >
              Choose vehicle
            </a>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-white/70">Prices on request</p>
            <a
              href={COMPANY.phoneLink}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition hover:bg-accent-bright"
            >
              <Phone aria-hidden="true" className="size-4" strokeWidth={2} />
              Call us
            </a>
          </>
        )}
      </div>
    </div>
  )
}
