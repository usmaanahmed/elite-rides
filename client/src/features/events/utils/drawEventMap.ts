// Draws an event trip on a Google map: a "Pick Up" pin and a "Drop off" pin joined by a dashed line.
// Needs "Maps JavaScript API" on the Google key (the same key as the address suggestions).
import { getGoogle, loadGoogleMaps } from '../../../shared/google/googleLoader'
import type { MapPoint } from '../../../shared/google/googlePlaces'

// Google needs a "Map ID" for the modern pins. "DEMO_MAP_ID" works for testing;
// for the live website make one in Google Cloud (Map Management) and put it in VITE_GOOGLE_MAP_ID.
const MAP_ID: string = (import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID').trim()
// Brand orange, same as --accent
const LINE_COLOUR = '#fc6203'

// The small part of Google's library we use (written by hand, so no extra types package is needed)
type GoogleMap = {
  fitBounds: (bounds: object, padding: number) => void
  setCenter: (position: MapPoint) => void
  setZoom: (zoom: number) => void
}

type MapsLibrary = {
  Map: new (element: HTMLElement, options: object) => GoogleMap
  Polyline: new (options: object) => object
}

type MarkerLibrary = {
  AdvancedMarkerElement: new (options: object) => object
}

type CoreLibrary = {
  LatLngBounds: new () => { extend: (position: MapPoint) => void }
}

// A label pin like "Pick Up" (orange) or "Drop off" (white)
function createLabelPin(label: string, isPickup: boolean): HTMLElement {
  let colourClasses = 'bg-white text-night ring-4 ring-white/30'
  if (isPickup) {
    colourClasses = 'bg-accent text-white ring-4 ring-accent/30'
  }

  const pin = document.createElement('div')
  pin.className = `rounded-full px-3 py-1.5 text-xs font-bold shadow-lg ${colourClasses}`
  pin.textContent = label
  return pin
}

// Draws the map inside the given box. Resolves true when the map is shown, false if Google could not load.
// pickup is null until the customer has chosen a pickup address (then only the drop off is shown).
export async function drawEventMap(element: HTMLElement, pickup: MapPoint | null, dropoff: MapPoint): Promise<boolean> {
  try {
    const isReady = await loadGoogleMaps()
    const google = getGoogle()
    if (!isReady || !google) {
      return false
    }

    const mapsLibrary = (await google.maps.importLibrary('maps')) as MapsLibrary
    const markerLibrary = (await google.maps.importLibrary('marker')) as MarkerLibrary
    const coreLibrary = (await google.maps.importLibrary('core')) as CoreLibrary

    const map = new mapsLibrary.Map(element, {
      mapId: MAP_ID,
      colorScheme: 'DARK',
      center: dropoff,
      zoom: 13,
      disableDefaultUI: true,
      zoomControl: true,
      fullscreenControl: true,
      // One finger scrolls the page on phones, two fingers move the map
      gestureHandling: 'cooperative',
    })

    new markerLibrary.AdvancedMarkerElement({
      map: map,
      position: dropoff,
      content: createLabelPin('Drop off', false),
      title: 'Drop off',
    })

    // Without a pickup there is nothing to join, so just show the event
    if (!pickup) {
      return true
    }

    new markerLibrary.AdvancedMarkerElement({
      map: map,
      position: pickup,
      content: createLabelPin('Pick Up', true),
      title: 'Pick Up',
      zIndex: 1000,
    })

    // A dashed orange line from the pickup to the drop off
    new mapsLibrary.Polyline({
      map: map,
      path: [pickup, dropoff],
      geodesic: true,
      strokeOpacity: 0,
      icons: [
        {
          icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.9, strokeColor: LINE_COLOUR, scale: 3 },
          offset: '0',
          repeat: '14px',
        },
      ],
    })

    // Zoom so both pins fit
    const bounds = new coreLibrary.LatLngBounds()
    bounds.extend(pickup)
    bounds.extend(dropoff)
    map.fitBounds(bounds, 70)
    return true
  } catch (error) {
    console.warn('The event map could not be shown:', error)
    return false
  }
}
