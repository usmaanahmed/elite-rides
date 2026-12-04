import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { usePublicStations } from '../../hooks/usePublicStations'
import type { PublicStation } from '../../types/station'
import { StationCard } from '../StationCard'

// At most this many other stations are shown at the bottom of the page
const MAX_OTHER_STATIONS = 3

type OtherStationsProps = {
  // The station this page is about (left out of the list)
  currentStationId: string
}

type OtherStation = {
  station: PublicStation
  // Place in the full list (same number as on the home page)
  position: number
}

// "Other stations we cover" at the bottom of the station page, using the same cards as the home page.
// Shows nothing while loading, on an error, or when there are no other stations.
export function OtherStations({ currentStationId }: OtherStationsProps) {
  const stationsQuery = usePublicStations()

  if (!stationsQuery.data) {
    return null
  }

  const otherStations: OtherStation[] = []
  for (let index = 0; index < stationsQuery.data.length; index++) {
    const station = stationsQuery.data[index]
    if (station.id !== currentStationId && otherStations.length < MAX_OTHER_STATIONS) {
      otherStations.push({ station: station, position: index + 1 })
    }
  }

  if (otherStations.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="other-stations-heading" className="mt-24 border-t border-white/10 pt-16 lg:mt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="other-stations-heading"
          className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
        >
          Other stations we cover
        </h2>
        <Link
          to="/#stations"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white"
        >
          All stations
          <ArrowRight
            aria-hidden="true"
            className="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {otherStations.map((item) => (
          <li key={item.station.id}>
            <StationCard station={item.station} position={item.position} />
          </li>
        ))}
      </ul>
    </section>
  )
}
