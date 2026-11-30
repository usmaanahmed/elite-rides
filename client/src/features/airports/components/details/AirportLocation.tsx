import { AirportRouteMap } from './AirportRouteMap'

type AirportLocationProps = {
  // A station or port (they have their own name and address)
  airport: { name: string; address: string }
}

// "Location" section of the station and port pages: the map with the address (see AirportRouteMap)
export function AirportLocation({ airport }: AirportLocationProps) {
  return (
    <section aria-labelledby="airport-location-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Location</p>
      <h2
        id="airport-location-heading"
        className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
      >
        Where we meet you
      </h2>

      <div className="mt-8">
        <AirportRouteMap routeName={airport.name} address={airport.address} />
      </div>
    </section>
  )
}
