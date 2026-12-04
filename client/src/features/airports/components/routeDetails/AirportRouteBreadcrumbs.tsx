import { ArrowRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '../../../../shared/constants/routes'
import { buildAirportLink } from '../../utils/buildAirportLink'

type AirportRouteBreadcrumbsProps = {
  airportId: string
  airportName: string
  routeName: string
}

// Top row of the route page: "Home › Airports › Heathrow › Heathrow to Central London" on the left,
// and an "All airport routes" link on the right (wide screens only)
export function AirportRouteBreadcrumbs({ airportId, airportName, routeName }: AirportRouteBreadcrumbsProps) {
  return (
    <div className="flex items-center justify-between gap-6">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/45">
          <li>
            <Link to={ROUTES.home} className="transition-colors hover:text-white">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </li>
          <li>
            <Link to="/#airports" className="transition-colors hover:text-white">
              Airports
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </li>
          <li>
            <Link to={buildAirportLink(airportId)} className="transition-colors hover:text-white">
              {airportName}
            </Link>
          </li>
          <li aria-hidden="true" className="hidden sm:block">
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </li>
          <li aria-current="page" className="hidden truncate font-medium text-white/80 sm:block">
            {routeName}
          </li>
        </ol>
      </nav>

      <Link
        to={ROUTES.airportRoutes}
        className="group hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-white/60 transition-colors hover:text-white md:inline-flex"
      >
        All airport routes
        <ArrowRight
          aria-hidden="true"
          className="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5"
          strokeWidth={2}
        />
      </Link>
    </div>
  )
}
