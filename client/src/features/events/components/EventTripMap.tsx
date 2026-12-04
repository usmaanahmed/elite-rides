import { ArrowUpRight, LoaderCircle, MapPinned } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fetchAddressPoint } from '../../../shared/google/googlePlaces'
import { drawEventMap } from '../utils/drawEventMap'

type EventTripMapProps = {
  eventName: string
  // The event's address (the "Drop off")
  dropoffAddress: string
  // The address the customer chose. "" until they choose one.
  pickupAddress: string
}

// 'loading' while Google loads, 'ready' when the map is drawn, 'failed' if the map could not be shown
type MapStatus = 'loading' | 'ready' | 'failed'

// Link that opens the trip (pickup to drop off) in Google Maps
function buildDirectionsLink(pickupAddress: string, dropoffAddress: string): string {
  let link = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dropoffAddress)
  if (pickupAddress !== '') {
    link = link + '&origin=' + encodeURIComponent(pickupAddress)
  }
  return link
}

// A Google map with a "Pick Up" pin (the customer's address) and a "Drop off" pin (the event).
// Underneath: both addresses and a link that opens the trip in Google Maps.
export function EventTripMap({ eventName, dropoffAddress, pickupAddress }: EventTripMapProps) {
  const mapBoxRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<MapStatus>('loading')

  // Draw the map once the box is on the page (and again when the pickup or the event changes)
  useEffect(() => {
    const mapBox = mapBoxRef.current
    if (!mapBox) {
      return
    }

    let isStillShown = true
    async function showMap(box: HTMLElement) {
      const dropoffPoint = await fetchAddressPoint(dropoffAddress)
      let pickupPoint = null
      if (pickupAddress !== '') {
        pickupPoint = await fetchAddressPoint(pickupAddress)
      }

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
  }, [dropoffAddress, pickupAddress])

  return (
    <div className="overflow-hidden rounded-[28px] bg-night-raised ring-1 ring-white/10">
      <div className="relative aspect-4/3 sm:aspect-16/10">
        {/* Google draws the map inside this box */}
        <div ref={mapBoxRef} role="region" aria-label={`Map of the trip to ${eventName}`} className="absolute inset-0" />

        {status === 'loading' && (
          <div className="absolute inset-0 grid place-items-center bg-night-raised">
            <LoaderCircle aria-hidden="true" className="size-6 animate-spin text-white/40" strokeWidth={2} />
            <span className="sr-only">Loading the map…</span>
          </div>
        )}

        {status === 'failed' && (
          <div className="absolute inset-0 isolate grid place-items-center bg-night-raised p-6 text-center">
            <div aria-hidden="true" className="map-grid absolute inset-0 -z-10" />
            <div className="flex flex-col items-center">
              <MapPinned aria-hidden="true" className="size-14 text-white/15" strokeWidth={1} />
              <p className="mt-3 text-sm font-medium text-white/50">The map couldn't load right now.</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full bg-accent" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Pick Up</p>
              <p className="mt-1 text-sm font-medium text-white">{pickupAddress || 'Choose your pickup above'}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full bg-white" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Drop off</p>
              <p className="mt-1 text-sm font-medium text-white">{dropoffAddress}</p>
            </div>
          </div>
        </div>

        <a
          href={buildDirectionsLink(pickupAddress, dropoffAddress)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-accent-bright transition-colors hover:text-white"
        >
          Open in Google Maps
          <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={2} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
