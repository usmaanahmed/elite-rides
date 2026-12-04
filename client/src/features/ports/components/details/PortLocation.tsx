import { PortRouteMap } from './PortRouteMap'

type PortLocationProps = {
  // A station or port (they have their own name and address)
  port: { name: string; address: string }
}

// "Location" section of the station and port pages: the map with the address (see PortRouteMap)
export function PortLocation({ port }: PortLocationProps) {
  return (
    <section aria-labelledby="port-location-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">Location</p>
      <h2
        id="port-location-heading"
        className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
      >
        Where we meet you
      </h2>

      <div className="mt-8">
        <PortRouteMap routeName={port.name} address={port.address} />
      </div>
    </section>
  )
}
