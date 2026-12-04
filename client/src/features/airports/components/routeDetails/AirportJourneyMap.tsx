import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fetchAddressPoint } from '../../../../shared/google/googlePlaces'
import { drawEventMap } from '../../../events/utils/drawEventMap'
import { buildMapEmbedLink } from '../../utils/buildMapLinks'
import { RouteJourneyStops } from './RouteJourneyStops'

type AirportJourneyMapProps = {
  routeName: string
  // The airport (where the customer is picked up)
  pickupAddress: string
  // The route's area (where the customer is dropped off), e.g. "Central London"
  dropoffAddress: string
}

// 'loading' while Google loads, 'ready' when the map is drawn, 'failed' if the map could not be drawn
type MapStatus = 'loading' | 'ready' | 'failed'

// Link that opens the trip (airport to drop-off) in Google Maps
function buildDirectionsLink(pickupAddress: string, dropoffAddress: string): string {
  return (
    'https://www.google.com/maps/dir/?api=1&origin=' +
    encodeURIComponent(pickupAddress) +
    '&destination=' +
    encodeURIComponent(dropoffAddress)
  )
}

// A dark Google map with a "Pick Up" pin (the airport) and a "Drop off" pin (the route area),
// joined by a dashed line. If Google can't draw it, a simple map of the drop-off area is shown instead.
// Underneath: both stops and a link that opens the directions in Google Maps.
export function AirportJourneyMap({ routeName, pickupAddress, dropoffAddress }: AirportJourneyMapProps) {
  const mapBoxRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<MapStatus>('loading')

  // Draw the map once the box is on the page (and again if the addresses change)
  useEffect(() => {
    const mapBox = mapBoxRef.current
    if (!mapBox) {
      return
    }

    let isStillShown = true
    async function showMap(box: HTMLElement): Promise<void> {
      const pickupPoint = await fetchAddressPoint(pickupAddress)
      const dropoffPoint = await fetchAddressPoint(dropoffAddress)

      let isDrawn = false
      if (dropoffPoint) {
        isDrawn = await drawEventMap(box, pickupPoint, dropoffPoint)
      }
      // Don't update a component that has already left the page
      if (!isStillShown) {
        return
      }
      if (isDrawn) {
        setStatus('ready')
      } else {
        setStatus('failed')
      }
    }
    showMap(mapBox)

    return () => {
      isStillShown = false
    }
  }, [pickupAddress, dropoffAddress])

  return (
    <div className="overflow-hidden rounded-[28px] bg-night-raised ring-1 ring-white/10">
      <div className="relative aspect-4/3 sm:aspect-16/9">
        {/* Google draws the map inside this box */}
        <div ref={mapBoxRef} role="region" aria-label={`Map of ${routeName}`} className="absolute inset-0" />

        {status === 'loading' && (
          <div className="absolute inset-0 grid place-items-center bg-night-raised">
            <LoaderCircle aria-hidden="true" className="size-6 animate-spin text-white/40" strokeWidth={2} />
            <span className="sr-only">Loading the map…</span>
          </div>
        )}

        {/* Backup: a simple map of the drop-off area (needs no Google key), turned dark with a CSS filter */}
        {status === 'failed' && (
          <iframe
            title={`Map of ${routeName}`}
            src={buildMapEmbedLink(dropoffAddress)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.55)_brightness(0.95)]"
          />
        )}
      </div>

      <div className="flex flex-col gap-6 border-t border-white/10 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <RouteJourneyStops pickup={pickupAddress} dropoff={dropoffAddress} />

        <a
          href={buildDirectionsLink(pickupAddress, dropoffAddress)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 shrink-0 items-center gap-1.5 self-start rounded-full border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10 sm:self-auto"
        >
          Directions
          <ArrowUpRight aria-hidden="true" className="size-4 text-accent-bright" strokeWidth={2} />
          <span className="sr-only"> (opens Google Maps in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
