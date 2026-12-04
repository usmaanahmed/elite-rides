import { Ship } from 'lucide-react'
import { SectionNotice } from '../../../../shared/components/feedback/SectionNotice'
import type { PublicPort } from '../../types/port'
import { PortRouteTile } from './PortRouteTile'

type PortRouteGridProps = {
  port: PublicPort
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

// The route cards of one port
export function PortRouteGrid({ port, limitToTwoRows }: PortRouteGridProps) {
  if (port.routes.length === 0) {
    return (
      <SectionNotice
        icon={Ship}
        title={'Routes from ' + port.name + ' on request'}
        message="Give us a call with your ship details and we'll arrange your transfer."
      />
    )
  }

  return (
    <ul aria-label={'Routes from ' + port.name} className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {port.routes.map((route, index) => (
        <li key={route.id} className={getHiddenClasses(index, limitToTwoRows)}>
          <PortRouteTile route={route} portName={port.name} />
        </li>
      ))}
    </ul>
  )
}
