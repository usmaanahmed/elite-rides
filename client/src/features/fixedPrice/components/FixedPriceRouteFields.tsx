import type { FocusEvent, KeyboardEvent } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { AddressSuggestionList } from '../../booking/components/AddressSuggestionList'
import { FieldError } from '../../booking/components/FieldError'
import { LocationRow } from '../../booking/components/LocationRow'
import { useAddressAutocomplete } from '../../booking/hooks/useAddressAutocomplete'
import type { FixedPriceBookingValues } from '../schemas/fixedPriceBookingSchema'

type AddressFieldName = 'pickup' | 'dropoff'

type FixedPriceRouteFieldsProps = {
  register: UseFormRegister<FixedPriceBookingValues>
  errors: FieldErrors<FixedPriceBookingValues>
  // Called when the customer picks a suggested address (Google or a saved airport / station)
  onAddressSelect: (fieldName: AddressFieldName, address: string) => void
  // Airport routes: the pickup is the airport and can't be changed ("" = customer types it)
  fixedPickup: string
  // Airport routes: the pickup can only be chosen inside this area ("" = the pickup stays the fixed airport name)
  pickupArea: string
  // Airport routes: the drop-off can only be chosen inside this area ("" = any address)
  dropoffArea: string
  // City routes: the drop-off is fixed and can't be changed ("" = customer chooses it)
  fixedDropoff: string
}

// Every row in the route box is 60px tall
const ROW_HEIGHT = 60

// The pickup and drop-off boxes in one card. Typing shows saved airports / stations
// and Google's address suggestions under the box (same as the home page booking form).
export function FixedPriceRouteFields({ register, errors, onAddressSelect, fixedPickup, pickupArea, dropoffArea, fixedDropoff }: FixedPriceRouteFieldsProps) {
  // Each box suggests only places inside its own area
  const autocomplete = useAddressAutocomplete('', { pickup: pickupArea, dropoff: dropoffArea }, ['pickup'])

  const pickupError = errors.pickup?.message
  const dropoffError = errors.dropoff?.message
  const hasError = Boolean(pickupError || dropoffError)

  let borderClasses = 'border-line focus-within:border-accent/50 focus-within:ring-accent/10'
  if (hasError) {
    borderClasses = 'border-danger/60 focus-within:ring-danger/10'
  }

  // Input props for one address box: the form's own props plus the suggestion list behaviour
  function getAddressInputProps(fieldName: AddressFieldName, rowIndex: number) {
    return {
      ...register(fieldName, {
        onChange: (event: { target: { value: string } }) => autocomplete.changeText(event.target.value),
        onBlur: () => autocomplete.close(),
      }),
      onFocus: (event: FocusEvent<HTMLInputElement>) =>
        autocomplete.openFor({ name: fieldName, rowIndex: rowIndex }, event.target.value),
      onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
          autocomplete.close()
        }
      },
    }
  }

  function handleSelect(address: string): void {
    if (!autocomplete.activeField) {
      return
    }
    onAddressSelect(autocomplete.activeField.name as AddressFieldName, address)
    autocomplete.finishSelection()
  }

  // Airport without an address: the pickup is the airport, so it is shown but can't be typed in.
  // Airport with an address: the customer searches inside the airport area instead.
  const isPickupLocked = fixedPickup !== '' && pickupArea === ''
  const isDropoffLocked = fixedDropoff !== ''

  let pickupPlaceholder = 'Address or postcode'
  if (pickupArea !== '') {
    pickupPlaceholder = 'Search a terminal or place at the pickup location'
  }

  let dropoffPlaceholder = 'Address or postcode'
  if (dropoffArea !== '') {
    dropoffPlaceholder = 'Search a street or postcode in the area'
  }

  return (
    <div className="relative">
      <div className={`relative overflow-hidden rounded-2xl border bg-surface-muted transition focus-within:ring-4 ${borderClasses}`}>
        {/* Dotted line from the pickup marker down to the drop-off marker (each row is 60px, so 30px = row centre) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[30px] left-[25px] top-[30px] z-10 border-l-[1.5px] border-dashed border-muted/40"
        />

        {isPickupLocked && (
          <LocationRow
            id="fixed-price-pickup"
            label="Pickup"
            marker="pickup"
            readOnly
            hasError={Boolean(pickupError)}
            {...register('pickup')}
          />
        )}
        {!isPickupLocked && (
          <LocationRow
            id="fixed-price-pickup"
            label="Pickup"
            marker="pickup"
            placeholder={pickupPlaceholder}
            hasError={Boolean(pickupError)}
            {...getAddressInputProps('pickup', 0)}
          />
        )}
        {isDropoffLocked && (
          <LocationRow
            id="fixed-price-dropoff"
            label="Drop-off"
            marker="dropoff"
            readOnly
            hasError={Boolean(dropoffError)}
            showDivider
            {...register('dropoff')}
          />
        )}
        {!isDropoffLocked && (
          <LocationRow
            id="fixed-price-dropoff"
            label="Drop-off"
            marker="dropoff"
            placeholder={dropoffPlaceholder}
            hasError={Boolean(dropoffError)}
            showDivider
            {...getAddressInputProps('dropoff', 1)}
          />
        )}
      </div>

      {/* The list sits outside the route box (which clips its corners), just under the active row */}
      {autocomplete.activeField && (
        <AddressSuggestionList
          savedAddresses={autocomplete.savedAddresses}
          googleAddresses={autocomplete.googleAddresses}
          googleProblem={autocomplete.googleProblem}
          top={(autocomplete.activeField.rowIndex + 1) * ROW_HEIGHT + 6}
          onSelect={handleSelect}
        />
      )}

      <FieldError id="fixed-price-pickup-error" message={pickupError} />
      <FieldError id="fixed-price-dropoff-error" message={dropoffError} />
    </div>
  )
}
