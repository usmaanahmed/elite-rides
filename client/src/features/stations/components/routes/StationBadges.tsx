import { TrainFront } from 'lucide-react'
import type { PublicStation } from '../../types/station'

type StationBadgesProps = {
  stations: PublicStation[]
  // The station that is chosen now
  selectedStationId: string
  onSelect: (stationId: string) => void
}

// A row of badges, one for each station. Tapping a badge shows the routes of that station.
// On phones the row scrolls sideways instead of wrapping into many lines.
export function StationBadges({ stations, selectedStationId, onSelect }: StationBadgesProps) {
  return (
    <div
      role="group"
      aria-label="Choose a station"
      className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
    >
      {stations.map((station) => {
        const isSelected = station.id === selectedStationId
        let badgeClasses = 'bg-white/5 text-white/70 ring-white/15 hover:bg-white/10 hover:text-white'
        let countClasses = 'bg-white/10 text-white/60'
        if (isSelected) {
          badgeClasses = 'bg-accent text-white ring-accent shadow-[0_12px_30px_-12px_rgba(252,98,3,0.8)]'
          countClasses = 'bg-white/20 text-white'
        }

        return (
          <button
            key={station.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(station.id)}
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 backdrop-blur-md transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${badgeClasses}`}
          >
            <TrainFront aria-hidden="true" className="size-4" strokeWidth={2} />
            {station.name}
            <span className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${countClasses}`}>
              {station.routes.length}
            </span>
          </button>
        )
      })}
    </div>
  )
}
