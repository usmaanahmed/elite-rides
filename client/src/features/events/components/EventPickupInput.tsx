import { MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { endPlacesSession, fetchPlaceSuggestions } from '../../../shared/google/googlePlaces'

type EventPickupInputProps = {
  id: string
  // The text in the box
  value: string
  onChange: (newValue: string) => void
  // Called when the customer picks one of Google's suggestions
  onPick: (address: string) => void
  // Called when the customer presses Enter in the box
  onEnter: () => void
}

const MIN_LETTERS_FOR_GOOGLE = 3
// Wait this long after the last key press before asking Google (saves requests)
const TYPING_DELAY_MS = 250

// A pickup text box that suggests Google locations while typing
export function EventPickupInput({ id, value, onChange, onPick, onEnter }: EventPickupInputProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [googleAddresses, setGoogleAddresses] = useState<string[]>([])
  // The text the Google list was fetched for, so an old slow answer is never shown
  const [googleText, setGoogleText] = useState('')
  const [googleProblem, setGoogleProblem] = useState('')

  const trimmedValue = value.trim()

  // Ask Google a moment after the customer stops typing
  useEffect(() => {
    if (!isOpen || trimmedValue.length < MIN_LETTERS_FOR_GOOGLE) {
      return
    }

    const timer = setTimeout(async () => {
      const result = await fetchPlaceSuggestions(trimmedValue)
      setGoogleAddresses(result.addresses)
      setGoogleProblem(result.problem)
      setGoogleText(trimmedValue)
    }, TYPING_DELAY_MS)

    return () => clearTimeout(timer)
  }, [trimmedValue, isOpen])

  const isGoogleSearchOn = trimmedValue.length >= MIN_LETTERS_FOR_GOOGLE
  const isGoogleLoading = isGoogleSearchOn && googleText !== trimmedValue

  let addressesToShow: string[] = []
  if (isGoogleSearchOn && googleText === trimmedValue) {
    addressesToShow = googleAddresses
  }

  // The short text shown when there are no addresses to list
  let message = ''
  if (isGoogleLoading) {
    message = 'Searching Google…'
  } else if (googleProblem !== '') {
    message = googleProblem
  } else if (addressesToShow.length === 0) {
    message = 'No Google locations found'
  }

  function selectAddress(address: string) {
    endPlacesSession()
    setIsOpen(false)
    onPick(address)
  }

  return (
    <div className="relative">
      <MapPin
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-accent-bright"
        strokeWidth={1.75}
      />
      <input
        id={id}
        type="text"
        value={value}
        placeholder="Search your pickup address"
        autoComplete="off"
        maxLength={200}
        onFocus={() => setIsOpen(true)}
        onChange={(changeEvent) => onChange(changeEvent.target.value)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={(keyEvent) => {
          if (keyEvent.key === 'Enter') {
            keyEvent.preventDefault()
            setIsOpen(false)
            onEnter()
          }
        }}
        className="h-14 w-full rounded-full border border-white/15 bg-white/5 pl-12 pr-5 text-base text-white placeholder:text-white/40 focus:border-accent focus:outline-none"
      />

      {isOpen && isGoogleSearchOn && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-white/15 bg-night-raised py-2 shadow-lg"
        >
          {addressesToShow.map((address) => (
            <button
              key={address}
              type="button"
              role="option"
              aria-selected={false}
              // onMouseDown (not onClick) so the choice happens before the input loses focus
              onMouseDown={(mouseEvent) => {
                mouseEvent.preventDefault()
                selectAddress(address)
              }}
              className="flex w-full items-start gap-3 px-4 py-2 text-left text-sm text-white hover:bg-white/10"
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-white/50" strokeWidth={2} />
              <span>{address}</span>
            </button>
          ))}
          {message !== '' && <p className="px-4 py-2 text-sm text-white/50">{message}</p>}
          {addressesToShow.length > 0 && <p className="px-4 pt-1 text-right text-[11px] text-white/40">Powered by Google</p>}
        </div>
      )}
    </div>
  )
}
