import { TrainFront } from 'lucide-react'
import { SectionNotice } from '../../../../shared/components/feedback/SectionNotice'
import type { PublicStation } from '../../types/station'
import { StationRouteTile } from './StationRouteTile'

type StationRouteGridProps = {
  station: PublicStation
  // true = show only the first 2 rows of cards (the home page). false = show every route.
  limitToTwoRows: boolean
}

// The grid has 1 card per row on phones, 2 on tablets and 3 on wide screens.
// This gives the Tailwind classes that hide a card which does not fit in the first 2 rows.
function getHiddenClasses(index: number, limitToTwoRows: boolean): string {
  if (!limitToTwoRows) {
    return ''
  }
  // Cards 1-2 fit on every screen (2 rows of 1 card)
  if (index < 2) {
    return ''
  }
  // Cards 3-4 fit from tablets up (2 rows of 2 cards)
  if (index < 4) {
    return 'hidden sm:block'
  }
  // Cards 5-6 fit on wide screens (2 rows of 3 cards)
  if (index < 6) {
    return 'hidden lg:block'
  }
  return 'hidden'
}

// The route cards of one station
export function StationRouteGrid({ station, limitToTwoRows }: StationRouteGridProps) {
  if (station.routes.length === 0) {
    return (
      <SectionNotice
        icon={TrainFront}
        title={'Routes from ' + station.name + ' on request'}
        message="Give us a call with your train details and we'll arrange your transfer."
      />
    )
  }

  return (
    <ul aria-label={'Routes from ' + station.name} className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {station.routes.map((route, index) => (
        <li key={route.id} className={getHiddenClasses(index, limitToTwoRows)}>
          <StationRouteTile route={route} stationName={station.name} />
        </li>
      ))}
    </ul>
  )
}
