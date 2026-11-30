import { PlaneLanding } from 'lucide-react'
import type { PublicAirport } from '../../types/airport'

type AirportBadgesProps = {
  airports: PublicAirport[]
  // The airport that is chosen now
  selectedAirportId: string
  onSelect: (airportId: string) => void
}

// A row of badges, one for each airport. Tapping a badge shows the routes of that airport.
// On phones the row scrolls sideways instead of wrapping into many lines.
export function AirportBadges({ airports, selectedAirportId, onSelect }: AirportBadgesProps) {
  return (
    <div
      role="group"
      aria-label="Choose an airport"
      className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
    >
      {airports.map((airport) => {
        const isSelected = airport.id === selectedAirportId
        let badgeClasses = 'bg-white/5 text-white/70 ring-white/15 hover:bg-white/10 hover:text-white'
        let countClasses = 'bg-white/10 text-white/60'
        if (isSelected) {
          badgeClasses = 'bg-accent text-white ring-accent shadow-[0_12px_30px_-12px_rgba(252,98,3,0.8)]'
          countClasses = 'bg-white/20 text-white'
        }

        return (
          <button
            key={airport.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(airport.id)}
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 backdrop-blur-md transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${badgeClasses}`}
          >
            <PlaneLanding aria-hidden="true" className="size-4" strokeWidth={2} />
            {airport.name}
            <span className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${countClasses}`}>
              {airport.routes.length}
            </span>
          </button>
        )
      })}
    </div>
  )
}
