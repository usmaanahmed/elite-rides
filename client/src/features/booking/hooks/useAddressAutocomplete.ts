import { useEffect, useState } from 'react'
import {
  endPlacesSession,
  fetchAreaBounds,
  fetchPlaceSuggestions,
  fetchDistrictsInArea,
  fetchTerminalsInArea,
  type AreaBounds,
} from '../../../shared/google/googlePlaces'
import type { DropdownAddress } from '../types/publicApi'
import { useDropdownAddresses } from './usePublicData'

// Which address box the suggestions list belongs to.
// rowIndex is the box's position in the route card (0 = pickup), used to place the list under it.
export type ActiveAddressField = {
  name: string
  rowIndex: number
}

// Google results remember which text they were for, so an old, slow answer is never shown
type PlaceResults = {
  forText: string
  addresses: string[]
  problem: string
}

// 2 letters are enough so short postcodes like "W2" or "E1" also show suggestions
const MIN_LETTERS_FOR_GOOGLE = 2
// Wait this long after the last key press before asking Google (saves requests)
const TYPING_DELAY_MS = 250
const MAX_SAVED_ADDRESSES = 5

// Saved airports/stations that match the typed text. With nothing typed yet, the first few are shown.
function findSavedAddresses(allAddresses: DropdownAddress[], text: string): DropdownAddress[] {
  const lowerText = text.trim().toLowerCase()
  const matches: DropdownAddress[] = []

  for (const address of allAddresses) {
    if (matches.length >= MAX_SAVED_ADDRESSES) {
      break
    }
    if (lowerText === '' || address.address.toLowerCase().includes(lowerText)) {
      matches.push(address)
    }
  }
  return matches
}

const MAX_POSTCODES_SHOWN = 100

// The area's postcodes that match the typed text ("sw1a" finds "SW1A 1AA"). Spaces and capitals don't matter.
function findMatchingPostcodes(allPostcodes: string[], text: string): string[] {
  const cleanText = text.replace(/\s+/g, '').toLowerCase()
  const matches: string[] = []

  for (const postcode of allPostcodes) {
    if (matches.length >= MAX_POSTCODES_SHOWN) {
      break
    }
    if (postcode.replace(/\s+/g, '').toLowerCase().includes(cleanText)) {
      matches.push(postcode)
    }
  }
  return matches
}

// The area's terminals that match the typed text ("tw6 1ew" or "terminal 5"). With nothing typed, all of them.
function findMatchingTerminals(allTerminals: string[], text: string): string[] {
  const cleanText = text.replace(/s+/g, '').toLowerCase()
  const matches: string[] = []

  for (const terminal of allTerminals) {
    if (terminal.replace(/s+/g, '').toLowerCase().includes(cleanText)) {
      matches.push(terminal)
    }
  }
  return matches
}

// Everything the address suggestion list needs: which box is open, what was typed,
// the matching airports/stations from the admin panel, and Google's suggestions.
// Pass limitToArea (e.g. "Central London, UK") to suggest only places inside that area.
// Then the saved airports / stations are not shown either.
// Pass areaByField (e.g. { pickup: "Heathrow Airport, UK", dropoff: "Bath, UK" }) to give a box its own area:
// a box that is listed there uses its area, every other box uses limitToArea.
// Pass terminalFields (e.g. ["pickup"]) to also list every terminal of the area in those boxes.
export function useAddressAutocomplete(
  defaultArea: string = '',
  areaByField: Record<string, string> = {},
  terminalFields: string[] = [],
) {
  const dropdownAddressesQuery = useDropdownAddresses()
  const [activeField, setActiveField] = useState<ActiveAddressField | null>(null)
  const [text, setText] = useState('')
  const [placeResults, setPlaceResults] = useState<PlaceResults>({ forText: '', addresses: [], problem: '' })
  // The map rectangle of limitToArea. Stays null until Google has found it (or if it can't)
  const [areaBounds, setAreaBounds] = useState<AreaBounds | null>(null)
  // The area text the lookup has finished for
  const [lookedUpArea, setLookedUpArea] = useState('')
  // All postcode districts inside the area (e.g. every district of Central London)
  const [areaPostcodes, setAreaPostcodes] = useState<string[]>([])
  // All terminals inside the area (e.g. Heathrow Terminal 2, 3, 4, 5)
  const [areaTerminals, setAreaTerminals] = useState<string[]>([])

  // The area for the box that is open right now
  let limitToArea = defaultArea
  if (activeField && areaByField[activeField.name] !== undefined) {
    limitToArea = areaByField[activeField.name]
  }

  const trimmedText = text.trim()
  const isOpen = activeField !== null
  const isLimitedToArea = limitToArea !== ''
  const isAreaLookupDone = lookedUpArea === limitToArea

  // Find the rectangle of the area once
  useEffect(() => {
    if (!isLimitedToArea) {
      return
    }
    async function lookUpArea() {
      const bounds = await fetchAreaBounds(limitToArea)
      setAreaBounds(bounds)
      setLookedUpArea(limitToArea)
    }
    lookUpArea()
  }, [limitToArea, isLimitedToArea])

  // Ask Google a moment after the customer stops typing
  useEffect(() => {
    if (!isOpen || trimmedText.length < MIN_LETTERS_FOR_GOOGLE) {
      return
    }
    // Wait for the area rectangle, so no address outside the area is ever suggested
    if (isLimitedToArea && (!isAreaLookupDone || areaBounds === null)) {
      return
    }

    const timer = setTimeout(async () => {
      const result = await fetchPlaceSuggestions(trimmedText, areaBounds)
      setPlaceResults({ forText: trimmedText, addresses: result.addresses, problem: result.problem })
    }, TYPING_DELAY_MS)

    // Typing again cancels the request that hasn't started yet
    return () => clearTimeout(timer)
  }, [trimmedText, isOpen, isLimitedToArea, isAreaLookupDone, areaBounds])

  // Every postcode district inside the area (only for boxes limited to an area)
  useEffect(() => {
    if (!isLimitedToArea || !isAreaLookupDone || areaBounds === null) {
      setAreaPostcodes([])
      return
    }
    async function loadPostcodes(bounds: AreaBounds) {
      const postcodes = await fetchDistrictsInArea(bounds)
      setAreaPostcodes(postcodes)
    }
    loadPostcodes(areaBounds)
  }, [isLimitedToArea, isAreaLookupDone, areaBounds])

  // The terminals of the area, only for the boxes that should list them (e.g. the airport pickup)
  const showsTerminals = activeField !== null && terminalFields.includes(activeField.name)
  useEffect(() => {
    if (!showsTerminals || !isLimitedToArea || !isAreaLookupDone || areaBounds === null) {
      setAreaTerminals([])
      return
    }
    async function loadTerminals(bounds: AreaBounds) {
      const terminals = await fetchTerminalsInArea(bounds)
      setAreaTerminals(terminals)
    }
    loadTerminals(areaBounds)
  }, [showsTerminals, isLimitedToArea, isAreaLookupDone, areaBounds])

  let savedAddresses: DropdownAddress[] = []
  if (dropdownAddressesQuery.data && !isLimitedToArea) {
    savedAddresses = findSavedAddresses(dropdownAddressesQuery.data, trimmedText)
  }

  let googleAddresses: string[] = []
  let googleProblem = ''
  if (placeResults.forText === trimmedText && trimmedText.length >= MIN_LETTERS_FOR_GOOGLE) {
    googleAddresses = placeResults.addresses
    googleProblem = placeResults.problem
  }
  // Inside an area the area's own postcode districts come first (filtered by what was typed), then Google's addresses
  if (isLimitedToArea && isOpen) {
    // A box that lists terminals (the airport pickup) shows the matching ones first, then Google's addresses.
    // Other boxes list the area's postcode districts first.
    if (showsTerminals) {
      googleAddresses = [...findMatchingTerminals(areaTerminals, trimmedText), ...googleAddresses]
    } else {
      googleAddresses = [...findMatchingPostcodes(areaPostcodes, trimmedText), ...googleAddresses]
    }
  }
  if (isLimitedToArea && isAreaLookupDone && areaBounds === null) {
    googleProblem = 'Could not find this area on Google Maps. Please call us to book.'
  }

  // The customer clicked into an address box
  function openFor(field: ActiveAddressField, currentText: string): void {
    setActiveField(field)
    setText(currentText)
  }

  // The customer typed in the open box
  function changeText(newText: string): void {
    setText(newText)
  }

  function close(): void {
    setActiveField(null)
  }

  // The customer picked an address: the list closes and Google starts a new session next time
  function finishSelection(): void {
    endPlacesSession()
    setActiveField(null)
  }

  return { activeField, savedAddresses, googleAddresses, googleProblem, openFor, changeText, close, finishSelection }
}
