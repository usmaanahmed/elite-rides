import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { TextArea } from '../../../shared/components/inputs/TextArea'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useVehicles } from '../../vehicles/hooks/useVehicles'
import type { Vehicle } from '../../vehicles/types/vehicle'
import { useAddAirport, useEditAirport } from '../hooks/useAirports'
import { airportFormSchema, DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH } from '../schemas/airportFormSchema'
import type { Airport, AirportFormValues, AirportPrice, AirportPriceFormValue, NewAirport } from '../types/airport'
import { AirportAddressInput } from './AirportAddressInput'
import { AirportImagesInput } from './AirportImagesInput'
import { AirportPricesInput } from './AirportPricesInput'

type AirportModalProps = {
  isOpen: boolean
  onClose: () => void
  // The airport being edited. null means the modal adds a new one.
  airportToEdit: Airport | null
  // Called with the saved airport after it has been added or updated
  onSaved: (airport: Airport, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'airport-form'

const emptyFormValues: AirportFormValues = {
  name: '',
  description: '',
  address: '',
  prices: [],
  existingImages: [],
  newImages: [],
}

// One price row for every vehicle. A saved airport fills in the prices it already has, the rest stay empty.
function buildPriceRows(vehicles: Vehicle[], savedPrices: AirportPrice[]): AirportPriceFormValue[] {
  const rows: AirportPriceFormValue[] = []
  for (const vehicle of vehicles) {
    const savedPrice = savedPrices.find((item) => item.vehicleId === vehicle.id)
    let priceText = ''
    if (savedPrice) {
      priceText = String(savedPrice.price)
    }
    rows.push({ vehicleId: vehicle.id, vehicleName: vehicle.name, price: priceText })
  }
  return rows
}

// Turns the price rows of the form into the list the server wants (only the vehicles that have a price)
function buildPricesToSave(rows: AirportPriceFormValue[]): AirportPrice[] {
  const prices: AirportPrice[] = []
  for (const row of rows) {
    if (row.price !== '') {
      prices.push({ vehicleId: row.vehicleId, price: Number(row.price) })
    }
  }
  return prices
}

// One modal for both adding a new airport and editing an existing one
export function AirportModal({ isOpen, onClose, airportToEdit, onSaved }: AirportModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AirportFormValues>({
    resolver: zodResolver(airportFormSchema),
    defaultValues: emptyFormValues,
    // Check a field once the user leaves it, then re-check it live as they fix it
    mode: 'onTouched',
  })

  const addMutation = useAddAirport()
  const editMutation = useEditAirport()
  const vehiclesQuery = useVehicles()
  const vehicles = vehiclesQuery.data

  const isEditing = airportToEdit !== null

  // Read the description (for the character counter) and the price rows as they are typed
  const watchedDescription = useWatch({ control, name: 'description' })
  const priceRows = useWatch({ control, name: 'prices' })
  let descriptionLength = 0
  if (watchedDescription) {
    descriptionLength = watchedDescription.length
  }

  // Every time the modal opens, fill the form with the airport being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen || !vehicles) return
    if (airportToEdit) {
      reset({
        name: airportToEdit.name,
        description: airportToEdit.description,
        address: airportToEdit.address,
        prices: buildPriceRows(vehicles, airportToEdit.prices),
        existingImages: airportToEdit.images,
        newImages: [],
      })
    } else {
      reset({ ...emptyFormValues, prices: buildPriceRows(vehicles, []) })
    }
  }, [isOpen, airportToEdit, vehicles, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Works out which saved images the admin removed (they were saved before but are not in the form any more)
  function getRemovedImageNames(values: AirportFormValues): string[] {
    const removedNames: string[] = []
    if (!airportToEdit) return removedNames

    for (const savedImage of airportToEdit.images) {
      const isStillKept = values.existingImages.some((image) => image.fileName === savedImage.fileName)
      if (!isStillKept) {
        removedNames.push(savedImage.fileName)
      }
    }
    return removedNames
  }

  // Only runs once every field has passed validation (the schema has already trimmed the text)
  async function saveAirport(values: AirportFormValues) {
    const airportData: NewAirport = {
      name: values.name,
      description: values.description,
      address: values.address,
      prices: buildPricesToSave(values.prices),
      newImages: values.newImages,
      removedImages: getRemovedImageNames(values),
    }

    try {
      let savedAirport: Airport
      if (airportToEdit) {
        savedAirport = await editMutation.mutateAsync({ airportId: airportToEdit.id, airport: airportData })
      } else {
        savedAirport = await addMutation.mutateAsync(airportData)
      }
      onSaved(savedAirport, isEditing)
      onClose()
    } catch (error) {
      let message = 'The airport could not be saved. Please try again.'
      if (error instanceof Error && error.message) {
        message = error.message
      }
      // 'root' is a form-wide error that isn't tied to one field
      setError('root', { message })
    }
  }

  // Works out what the "Price per vehicle" part of the form should show
  function renderPrices() {
    if (vehiclesQuery.isPending) {
      return <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
    }
    if (vehiclesQuery.isError) {
      return <Alert variant="error" title="Vehicles could not be loaded" description={vehiclesQuery.error.message} />
    }
    if (vehiclesQuery.data.length === 0) {
      return <Alert variant="error" title="Add a vehicle first" description="Airport prices are set per vehicle." />
    }
    return <AirportPricesInput rows={priceRows ?? []} register={register} errors={errors} />
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit airport' : 'Add airport'}
      description="Airport details, photos, its location on Google Maps and the price for each vehicle."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save airport"
          isSubmitting={isSubmitting}
          canReset={isDirty}
          onReset={() => reset()}
          onCancel={handleClose}
        />
      }
      // A stray click outside shouldn't throw away a half-filled form
      closeOnBackdropClick={!isDirty}
    >
      {/* noValidate turns off the browser's own validation popups, so only our messages show */}
      <form id={FORM_ID} onSubmit={handleSubmit(saveAirport)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Airport name" htmlFor="airportName" error={errors.name?.message}>
          <TextInput
            id="airportName"
            placeholder="e.g. London Heathrow Airport"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="airportDescription"
          error={errors.description?.message}
          isOptional
          labelExtra={
            <span className={`text-xs tabular-nums ${descriptionLength > DESCRIPTION_MAX_LENGTH ? 'text-danger' : 'text-muted'}`}>
              {descriptionLength} / {DESCRIPTION_MAX_LENGTH}
            </span>
          }
        >
          <TextArea
            id="airportDescription"
            placeholder="e.g. Terminals, pickup points, parking details"
            {...register('description')}
            hasError={!!errors.description}
          />
        </FormField>

        <FormField label="Address (Google Map)" htmlFor="airportAddress" error={errors.address?.message}>
          {/* Controller connects inputs that aren't a plain text box to the form */}
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <AirportAddressInput
                id="airportAddress"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={!!errors.address}
              />
            )}
          />
        </FormField>

        <FormField label="Images" htmlFor="airportImages" error={errors.newImages?.message} isOptional>
          <Controller
            name="newImages"
            control={control}
            render={({ field: newImagesField }) => (
              <Controller
                name="existingImages"
                control={control}
                render={({ field: existingImagesField }) => (
                  <AirportImagesInput
                    id="airportImages"
                    existingImages={existingImagesField.value}
                    newImages={newImagesField.value}
                    onExistingImagesChange={existingImagesField.onChange}
                    onNewImagesChange={newImagesField.onChange}
                    hasError={!!errors.newImages}
                  />
                )}
              />
            )}
          />
        </FormField>

        <FormField label="Price per vehicle" htmlFor="airportPrices" isOptional>
          <div id="airportPrices">{renderPrices()}</div>
          <p className="mt-2 text-xs text-muted">Leave a vehicle empty if it is not offered at this airport.</p>
        </FormField>
      </form>
    </Modal>
  )
}
