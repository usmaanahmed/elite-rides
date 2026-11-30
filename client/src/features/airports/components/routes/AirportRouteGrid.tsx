import { PlaneTakeoff } from 'lucide-react'
import { SectionNotice } from '../../../../shared/components/feedback/SectionNotice'
import type { PublicAirport } from '../../types/airport'
import { AirportRouteTile } from './AirportRouteTile'

type AirportRouteGridProps = {
  airport: PublicAirport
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

// The route cards of one airport
export function AirportRouteGrid({ airport, limitToTwoRows }: AirportRouteGridProps) {
  if (airport.routes.length === 0) {
    return (
      <SectionNotice
        icon={PlaneTakeoff}
        title={'Routes from ' + airport.name + ' on request'}
        message="Give us a call with your flight details and we'll arrange your transfer."
      />
    )
  }

  return (
    <ul aria-label={'Routes from ' + airport.name} className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {airport.routes.map((route, index) => (
        <li key={route.id} className={getHiddenClasses(index, limitToTwoRows)}>
          <AirportRouteTile route={route} airportName={airport.name} />
        </li>
      ))}
    </ul>
  )
}
