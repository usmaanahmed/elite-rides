import { Route } from 'lucide-react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import type { PublicCity } from '../types/city'
import { CityRouteTile } from './CityRouteTile'

type CityRouteGridProps = {
  city: PublicCity
  // true = show only the first row of cards (home page). false = show every route.
  limitToOneRow: boolean
}

// The grid has 1 card per row on phones, 2 on tablets and 3 on wide screens.
// This gives the Tailwind classes that hide a card which does not fit in the first row.
function getHiddenClasses(index: number, limitToOneRow: boolean): string {
  if (!limitToOneRow) {
    return ''
  }
  if (index === 0) {
    return ''
  }
  if (index === 1) {
    return 'hidden sm:block'
  }
  if (index === 2) {
    return 'hidden lg:block'
  }
  return 'hidden'
}

// The route cards of one city
export function CityRouteGrid({ city, limitToOneRow }: CityRouteGridProps) {
  if (city.routes.length === 0) {
    return (
      <SectionNotice
        icon={Route}
        title={'Routes from ' + city.name + ' on request'}
        message="Call us with your drop-off and we'll arrange your transfer."
      />
    )
  }

  return (
    <ul aria-label={'Routes from ' + city.name} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {city.routes.map((route, index) => (
        <li key={route.id} className={getHiddenClasses(index, limitToOneRow)}>
          <CityRouteTile city={city} route={route} />
        </li>
      ))}
    </ul>
  )
}
