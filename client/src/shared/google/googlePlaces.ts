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
  location?: { toJSON: () => { lat: number; lng: number } }
  displayName?: string | null
  formattedAddress?: string | null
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
    searchByText: (request: {
      textQuery: string
      fields: string[]
      maxResultCount: number
      // Only places inside this rectangle are found
      locationRestriction?: AreaBounds
    }) => Promise<{ places: AreaPlace[] }>
  }
}

// Areas already looked up (an address -> its rectangle), so Google is asked only once per area
const boundsByArea = new Map<string, AreaBounds | null>()

// Google gives some areas (e.g. "Central London") a tiny rectangle, like a single point.
// So every area is at least this far (in degrees, about 3 km) from its middle to each side.
const MIN_AREA_HALF_SIZE_DEGREES = 0.027

// Makes a too small rectangle bigger around its middle. A big enough rectangle stays as it is.
function makeAreaBigEnough(bounds: AreaBounds): AreaBounds {
  const centerLatitude = (bounds.north + bounds.south) / 2
  const centerLongitude = (bounds.east + bounds.west) / 2
  // Longitude degrees are shorter than latitude degrees in the UK, so they need to be a bit bigger
  const longitudeHalfSize = MIN_AREA_HALF_SIZE_DEGREES * 1.6

  return {
    north: Math.max(bounds.north, centerLatitude + MIN_AREA_HALF_SIZE_DEGREES),
    south: Math.min(bounds.south, centerLatitude - MIN_AREA_HALF_SIZE_DEGREES),
    east: Math.max(bounds.east, centerLongitude + longitudeHalfSize),
    west: Math.min(bounds.west, centerLongitude - longitudeHalfSize),
  }
}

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
      bounds = makeAreaBigEnough(result.places[0].viewport.toJSON())
    }
    boundsByArea.set(areaAddress, bounds)
    return bounds
  } catch (error) {
    console.warn('Could not find the area on Google Maps:', error)
    return null
  }
}

// Terminals already looked up (an area rectangle -> its terminals), so Google is asked only once per area
const terminalsByArea = new Map<string, string[]>()
const MAX_TERMINALS = 20

// Every terminal inside an area, e.g. Heathrow Terminal 2, 3, 4 and 5, as full addresses with postcode
// ("Heathrow Terminal 3, Hounslow TW6 1SX, UK"). Gives an empty list if Google fails.
export async function fetchTerminalsInArea(areaBounds: AreaBounds): Promise<string[]> {
  const cacheKey = `${areaBounds.north},${areaBounds.south},${areaBounds.east},${areaBounds.west}`
  const savedTerminals = terminalsByArea.get(cacheKey)
  if (savedTerminals) {
    return savedTerminals
  }

  try {
    const isReady = await loadGoogleMaps()
    const google = getGoogle()
    if (!isReady || !google) {
      return []
    }

    const places = (await google.maps.importLibrary('places')) as PlacesLibrary
    const result = await places.Place.searchByText({
      textQuery: 'terminal',
      fields: ['displayName', 'formattedAddress'],
      maxResultCount: MAX_TERMINALS,
      locationRestriction: areaBounds,
    })

    // One entry per terminal number ("Terminal 3"). Google gives the same terminal many times
    // (bus stops, stations, other spellings), so the longest, clearest name is kept.
    const bestNameByKey = new Map<string, { name: string; address: string }>()
    for (const place of result.places) {
      if (!place.displayName) {
        continue
      }
      const name = place.displayName
      const lowerName = name.toLowerCase()
      const isRealTerminal =
        lowerName.includes('terminal') &&
        !lowerName.includes('parking') &&
        !lowerName.includes('lounge') &&
        !lowerName.includes('station') &&
        !lowerName.includes('stop')
      if (!isRealTerminal) {
        continue
      }

      // "Terminal 3" -> key "3". A terminal without a number is its own key.
      const numberMatch = lowerName.match(/terminals*(d+)/)
      let key = lowerName
      if (numberMatch) {
        key = numberMatch[1]
      }

      const savedPlace = bestNameByKey.get(key)
      if (!savedPlace || name.length > savedPlace.name.length) {
        bestNameByKey.set(key, { name: name, address: place.formattedAddress ?? '' })
      }
    }

    const terminals: string[] = []
    for (const place of bestNameByKey.values()) {
      let fullAddress = place.name
      // Google often repeats the name at the start of the address ("Terminal 5, Terminal 5, London ...")
      const addressRepeatsName = place.address.toLowerCase().startsWith(place.name.toLowerCase())
      if (place.address !== '' && addressRepeatsName) {
        fullAddress = place.address
      } else if (place.address !== '') {
        fullAddress = `${place.name}, ${place.address}`
      }
      terminals.push(fullAddress)
    }
    terminalsByArea.set(cacheKey, terminals)
    return terminals
  } catch (error) {
    console.warn('Could not find the terminals of this area:', error)
    return []
  }
}

// Postcode districts already looked up (an area rectangle -> its districts), so postcodes.io is asked only once per area
const districtsByArea = new Map<string, string[]>()

// postcodes.io gives at most 100 districts per call and looks at most 25 km around a point
const DISTRICT_SEARCH_MAX_RADIUS_METERS = 25000
const DISTRICT_SEARCH_LIMIT = 100
const METERS_PER_DEGREE = 111000

// Every postcode district (e.g. "WC2N", "SW1A") inside an area, so a big area like "Central London"
// is fully covered. Uses the free postcodes.io service. Gives an empty list if it fails.
export async function fetchDistrictsInArea(areaBounds: AreaBounds): Promise<string[]> {
  const cacheKey = `${areaBounds.north},${areaBounds.south},${areaBounds.east},${areaBounds.west}`
  const savedDistricts = districtsByArea.get(cacheKey)
  if (savedDistricts) {
    return savedDistricts
  }

  const centerLatitude = (areaBounds.north + areaBounds.south) / 2
  const centerLongitude = (areaBounds.east + areaBounds.west) / 2

  // Search a circle that reaches the corners of the rectangle (1 degree of longitude is shorter than 1 of latitude)
  const heightMeters = (areaBounds.north - areaBounds.south) * METERS_PER_DEGREE
  const widthMeters = (areaBounds.east - areaBounds.west) * METERS_PER_DEGREE * Math.cos((centerLatitude * Math.PI) / 180)
  const cornerDistance = Math.sqrt(heightMeters * heightMeters + widthMeters * widthMeters) / 2
  const radius = Math.min(Math.round(cornerDistance), DISTRICT_SEARCH_MAX_RADIUS_METERS)

  const url =
    `https://api.postcodes.io/outcodes?lon=${centerLongitude}&lat=${centerLatitude}` +
    `&radius=${radius}&limit=${DISTRICT_SEARCH_LIMIT}`

  try {
    const response = await fetch(url)
    const data = (await response.json()) as {
      result: { outcode: string; latitude: number; longitude: number }[] | null
    }

    const districts: string[] = []
    for (const district of data.result ?? []) {
      // Keep only districts whose middle is inside the area rectangle
      const isInsideLatitude = district.latitude <= areaBounds.north && district.latitude >= areaBounds.south
      const isInsideLongitude = district.longitude <= areaBounds.east && district.longitude >= areaBounds.west
      if (isInsideLatitude && isInsideLongitude) {
        districts.push(district.outcode)
      }
    }
    districtsByArea.set(cacheKey, districts)
    return districts
  } catch (error) {
    console.warn('Could not get the postcode districts of this area:', error)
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

// A point on the map
export type MapPoint = {
  lat: number
  lng: number
}

// Addresses already looked up (an address -> its point), so Google is asked only once per address
const pointByAddress = new Map<string, MapPoint | null>()

// The map point of an address, e.g. "Wembley Stadium, London". Gives null if Google can't find it.
export async function fetchAddressPoint(address: string): Promise<MapPoint | null> {
  if (pointByAddress.has(address)) {
    return pointByAddress.get(address) ?? null
  }

  try {
    const isReady = await loadGoogleMaps()
    const google = getGoogle()
    if (!isReady || !google) {
      return null
    }

    const places = (await google.maps.importLibrary('places')) as PlacesLibrary
    const result = await places.Place.searchByText({
      textQuery: address,
      fields: ['location'],
      maxResultCount: 1,
    })

    let point: MapPoint | null = null
    if (result.places.length > 0 && result.places[0].location) {
      point = result.places[0].location.toJSON()
    }
    pointByAddress.set(address, point)
    return point
  } catch (error) {
    console.warn('Could not find the address on Google Maps:', error)
    return null
  }
}
