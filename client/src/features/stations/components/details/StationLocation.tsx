import { StationRouteMap } from './StationRouteMap'

type StationLocationProps = {
  // A station or port (they have their own name and address)
  station: { name: string; address: string }
}

// "Location" section of the station and port pages: the map with the address (see StationRouteMap)
export function StationLocation({ station }: StationLocationProps) {
  return (
    <section aria-labelledby="station-location-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Location</p>
      <h2
        id="station-location-heading"
        className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
      >
        Where we meet you
      </h2>

      <div className="mt-8">
        <StationRouteMap routeName={station.name} address={station.address} />
      </div>
    </section>
  )
}
