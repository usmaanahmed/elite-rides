// Google address suggestions ("Places API (New)"), loaded with a plain <script> tag (no npm package).
// If the key is missing or Google fails, the suggestions are simply empty: the customer can still type.
import { getGoogle, loadGoogleMaps } from './googleLoader'

// The small part of Google's library we use (written by hand, so no extra types package is needed)
type PlaceAddressComponent = {
  longText: string | null
  types: string[]
}

type PlaceDetails = {
  fetchFields: (request: { fields: string[] }) => Promise<unknown>
  addressComponents?: PlaceAddressComponent[]
}

type PlacePrediction = {
  text: { toString: () => string }
  toPlace: () => PlaceDetails
}

type SuggestionsResult = {
  suggestions: { placePrediction: PlacePrediction | null }[]
}

// A rectangle on the map (north/south = latitudes, east/west = longitudes)
export type AreaBounds = {
  north: number
  south: number
  east: number
  west: number
}

type AreaPlace = {
  viewport?: { toJSON: () => AreaBounds }
}

type AutocompleteRequest = {
  input: string
  sessionToken: object
  includedRegionCodes: string[]
  // Only places inside this rectangle are suggested
  locationRestriction?: AreaBounds
}

type PlacesLibrary = {
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (request: AutocompleteRequest) => Promise<SuggestionsResult>
  }
  AutocompleteSessionToken: new () => object
  Place: {
    searchByText: (request: { textQuery: string; fields: string[]; maxResultCount: number }) => Promise<{ places: AreaPlace[] }>
  }
}

// Areas already looked up (an address -> its rectangle), so Google is asked only once per area
const boundsByArea = new Map<string, AreaBounds | null>()

// The rectangle Google uses for an area, e.g. "Central London, UK". Gives null if Google can't find it.
export async function fetchAreaBounds(areaAddress: string): Promise<AreaBounds | null> {
  if (boundsByArea.has(areaAddress)) {
    return boundsByArea.get(areaAddress) ?? null
  }

  try {
    const isReady = await loadGoogleMaps()
    const google = getGoogle()
    if (!isReady || !google) {
      return null
    }

    const places = (await google.maps.importLibrary('places')) as PlacesLibrary
    const result = await places.Place.searchByText({
      textQuery: areaAddress,
      fields: ['viewport'],
      maxResultCount: 1,
    })

    let bounds: AreaBounds | null = null
    if (result.places.length > 0 && result.places[0].viewport) {
      bounds = result.places[0].viewport.toJSON()
    }
    boundsByArea.set(areaAddress, bounds)
    return bounds
  } catch (error) {
    console.warn('Could not find the area on Google Maps:', error)
    return null
  }
}

// Postcodes already looked up (an area rectangle -> its postcodes), so the free postcode service is asked only once per area
const postcodesByArea = new Map<string, string[]>()

// The postcode service never looks further than 2 km and gives at most 100 postcodes per call
const POSTCODE_SEARCH_RADIUS_METERS = 2000
const POSTCODE_SEARCH_LIMIT = 100

// All UK postcodes inside an area (e.g. every postcode of "Central London"), nearest to the middle first.
// Uses the free postcodes.io service. Gives an empty list if it fails.
export async function fetchPostcodesInArea(areaBounds: AreaBounds): Promise<string[]> {
  const cacheKey = `${areaBounds.north},${areaBounds.south},${areaBounds.east},${areaBounds.west}`
  const savedPostcodes = postcodesByArea.get(cacheKey)
  if (savedPostcodes) {
    return savedPostcodes
  }

  const centerLatitude = (areaBounds.north + areaBounds.south) / 2
  const centerLongitude = (areaBounds.east + areaBounds.west) / 2
  const url =
    `https://api.postcodes.io/postcodes?lon=${centerLongitude}&lat=${centerLatitude}` +
    `&radius=${POSTCODE_SEARCH_RADIUS_METERS}&limit=${POSTCODE_SEARCH_LIMIT}`

  try {
    const response = await fetch(url)
    const data = (await response.json()) as {
      result: { postcode: string; latitude: number; longitude: number }[] | null
    }

    const postcodes: string[] = []
    for (const place of data.result ?? []) {
      // Keep only postcodes really inside the area rectangle
      const isInsideLatitude = place.latitude <= areaBounds.north && place.latitude >= areaBounds.south
      const isInsideLongitude = place.longitude <= areaBounds.east && place.longitude >= areaBounds.west
      if (isInsideLatitude && isInsideLongitude) {
        postcodes.push(place.postcode)
      }
    }
    postcodesByArea.set(cacheKey, postcodes)
    return postcodes
  } catch (error) {
    console.warn('Could not get the postcodes of this area:', error)
    return []
  }
}

// Google bills one "session" from the first letter typed until an address is chosen
let sessionToken: object | null = null
// Remembers Google's prediction for each suggested text, so we can ask for its postcode when it is picked
const predictionByText = new Map<string, PlacePrediction>()

// Google's answer: the addresses, plus a short reason when something went wrong (empty when all is fine)
export type PlaceSuggestionsResult = {
  addresses: string[]
  problem: string
}

// Google's suggested UK addresses for what the customer has typed, e.g. "heath" -> "Heathrow Airport, …"
// Pass areaBounds to suggest only places inside that area.
export async function fetchPlaceSuggestions(text: string, areaBounds: AreaBounds | null = null): Promise<PlaceSuggestionsResult> {
  try {
    const isReady = await loadGoogleMaps()
    const google = getGoogle()
    if (!isReady || !google) {
      return { addresses: [], problem: 'Google Maps could not load. Check the API key and its allowed websites (localhost:5174).' }
    }

    const places = (await google.maps.importLibrary('places')) as PlacesLibrary
    if (!sessionToken) {
      sessionToken = new places.AutocompleteSessionToken()
    }

    const request: AutocompleteRequest = {
      input: text,
      sessionToken: sessionToken,
      includedRegionCodes: ['gb'],
    }
    if (areaBounds) {
      request.locationRestriction = areaBounds
    }
    const result = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions(request)

    const addresses: string[] = []
    for (const suggestion of result.suggestions) {
      if (suggestion.placePrediction) {
        const text = suggestion.placePrediction.text.toString()
        predictionByText.set(text, suggestion.placePrediction)
        addresses.push(text)
      }
    }
    return { addresses: addresses, problem: '' }
  } catch (error) {
    console.warn('Google address suggestions are not available:', error)
    return { addresses: [], problem: 'Google suggestions failed. Enable "Places API (New)" for this key.' }
  }
}

// A picked Google address often has no postcode (e.g. "Leonardo Hotel London Croydon, Wellesley Road, Croydon, UK"),
// but fixed prices are matched by postcode. So we ask Google for the postcode and add it at the end:
// "Leonardo Hotel London Croydon, Wellesley Road, Croydon, UK CR0 9XY".
// If anything fails, the address is returned unchanged.
export async function addPostcodeToAddress(address: string): Promise<string> {
  const prediction = predictionByText.get(address)
  if (!prediction) {
    return address
  }

  try {
    const place = prediction.toPlace()
    await place.fetchFields({ fields: ['addressComponents'] })

    const components = place.addressComponents || []
    for (const component of components) {
      if (component.types.includes('postal_code') && component.longText) {
        const postcode = component.longText
        // Already in the text (with or without space)? Then nothing to add
        if (address.replace(/\s+/g, '').toUpperCase().includes(postcode.replace(/\s+/g, '').toUpperCase())) {
          return address
        }
        return `${address} ${postcode}`
      }
    }
  } catch (error) {
    console.warn('Could not get the postcode for this address:', error)
  }
  return address
}

// Call after the customer picks an address, so the next search starts a new Google session
export function endPlacesSession(): void {
  sessionToken = null
}
