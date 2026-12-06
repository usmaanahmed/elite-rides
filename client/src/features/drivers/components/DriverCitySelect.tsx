import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { UK_CITIES } from '../constants/ukCities'
import { DRIVER_INPUT_CLASSES } from './DriverFormField'

type DriverCitySelectProps = {
  // Matches the label's htmlFor
  inputId: string
  // The chosen city ('' = none chosen yet)
  value: string
  onChange: (city: string) => void
}

// A drop-down of UK cities you can search by typing. Click a city (or press Enter) to choose it.
export function DriverCitySelect({ inputId, value, onChange }: DriverCitySelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  // What is typed in the box right now
  const [searchText, setSearchText] = useState(value)
  // The city highlighted with the arrow keys
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Only the cities that contain the typed text (not case sensitive)
  const lowerSearchText = searchText.trim().toLowerCase()
  const matchingCities: string[] = []
  for (const city of UK_CITIES) {
    if (city.toLowerCase().includes(lowerSearchText)) {
      matchingCities.push(city)
    }
  }

  // Close the list when the driver clicks somewhere else. The box then shows the chosen city again.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchText(value)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [value])

  function chooseCity(city: string): void {
    onChange(city)
    setSearchText(city)
    setIsOpen(false)
  }

  function handleTyping(text: string): void {
    setSearchText(text)
    setHighlightedIndex(0)
    setIsOpen(true)
    // Typing again means the old choice no longer counts
    if (value !== '') {
      onChange('')
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      if (highlightedIndex < matchingCities.length - 1) {
        setHighlightedIndex(highlightedIndex + 1)
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (highlightedIndex > 0) {
        setHighlightedIndex(highlightedIndex - 1)
      }
    } else if (event.key === 'Enter') {
      // Enter chooses the highlighted city instead of sending the form
      if (isOpen && matchingCities.length > 0) {
        event.preventDefault()
        chooseCity(matchingCities[highlightedIndex])
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setSearchText(value)
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={inputId + '-list'}
        autoComplete="off"
        value={searchText}
        placeholder="Search and select city"
        onChange={(event) => handleTyping(event.target.value)}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className={DRIVER_INPUT_CLASSES + ' pr-10'}
      />
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-white/60" />

      {isOpen && (
        <ul
          id={inputId + '-list'}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-white/15 bg-night-raised py-1 shadow-2xl"
        >
          {matchingCities.length === 0 && <li className="px-4 py-3 text-sm text-white/60">No city found</li>}
          {matchingCities.map((city, index) => {
            let itemClasses = 'text-white/90'
            if (index === highlightedIndex) {
              itemClasses = 'bg-accent/25 text-white'
            }
            return (
              <li
                key={city}
                role="option"
                aria-selected={city === value}
                onMouseDown={(event) => {
                  // Keeps the box from losing focus before the click is counted
                  event.preventDefault()
                  chooseCity(city)
                }}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={'cursor-pointer px-4 py-2 text-sm ' + itemClasses}
              >
                {city}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
