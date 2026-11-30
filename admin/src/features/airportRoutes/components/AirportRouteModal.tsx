import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { SelectInput, type SelectOption } from '../../../shared/components/inputs/SelectInput'
import { TextArea } from '../../../shared/components/inputs/TextArea'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useAirports } from '../../airports/hooks/useAirports'
import type { Airport } from '../../airports/types/airport'
import { useVehicles } from '../../vehicles/hooks/useVehicles'
import type { Vehicle } from '../../vehicles/types/vehicle'
import { useAddAirportRoute, useEditAirportRoute } from '../hooks/useAirportRoutes'
import { airportRouteFormSchema, DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH } from '../schemas/airportRouteFormSchema'
import type {
  AirportRoute,
  AirportRouteFormValues,
  AirportRoutePrice,
  AirportRoutePriceFormValue,
  NewAirportRoute,
} from '../types/airportRoute'
import { AirportRouteAddressInput } from './AirportRouteAddressInput'
import { AirportRoutePricesInput } from './AirportRoutePricesInput'
import { AirportImagesInput } from '../../airports/components/AirportImagesInput'

type AirportRouteModalProps = {
  isOpen: boolean
  onClose: () => void
  // The route being edited. null means the modal adds a new one.
  routeToEdit: AirportRoute | null
  // The airport that is pre-selected when adding a new route ("" = none)
  defaultAirportId: string
  // Called with the saved route after it has been added or updated
  onSaved: (route: AirportRoute, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'airport-route-form'

const emptyFormValues: AirportRouteFormValues = {
  airportId: '',
  name: '',
  description: '',
  address: '',
  prices: [],
  existingImages: [],
  newImages: [],
}

// One price row for every vehicle. A saved route fills in the prices it already has, the rest stay empty.
function buildPriceRows(vehicles: Vehicle[], savedPrices: AirportRoutePrice[]): AirportRoutePriceFormValue[] {
  const rows: AirportRoutePriceFormValue[] = []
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
function buildPricesToSave(rows: AirportRoutePriceFormValue[]): AirportRoutePrice[] {
  const prices: AirportRoutePrice[] = []
  for (const row of rows) {
    if (row.price !== '') {
      prices.push({ vehicleId: row.vehicleId, price: Number(row.price) })
    }
  }
  return prices
}

// The airports as options for the dropdown
function buildAirportOptions(airports: Airport[]): SelectOption[] {
  const options: SelectOption[] = []
  for (const airport of airports) {
    options.push({ value: airport.id, label: airport.name })
  }
  return options
}

// One modal for both adding a new route and editing an existing one
export function AirportRouteModal({ isOpen, onClose, routeToEdit, defaultAirportId, onSaved }: AirportRouteModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AirportRouteFormValues>({
    resolver: zodResolver(airportRouteFormSchema),
    defaultValues: emptyFormValues,
    // Check a field once the user leaves it, then re-check it live as they fix it
    mode: 'onTouched',
  })

  const addMutation = useAddAirportRoute()
  const editMutation = useEditAirportRoute()
  const vehiclesQuery = useVehicles()
  const airportsQuery = useAirports()
  const vehicles = vehiclesQuery.data

  const isEditing = routeToEdit !== null

  // Read the description (for the character counter) and the price rows as they are typed
  const watchedDescription = useWatch({ control, name: 'description' })
  const priceRows = useWatch({ control, name: 'prices' })
  let descriptionLength = 0
  if (watchedDescription) {
    descriptionLength = watchedDescription.length
  }

  // Every time the modal opens, fill the form with the route being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen || !vehicles) return
    if (routeToEdit) {
      reset({
        airportId: routeToEdit.airportId,
        name: routeToEdit.name,
        description: routeToEdit.description,
        address: routeToEdit.address,
        prices: buildPriceRows(vehicles, routeToEdit.prices),
        existingImages: routeToEdit.images,
        newImages: [],
      })
    } else {
      reset({ ...emptyFormValues, airportId: defaultAirportId, prices: buildPriceRows(vehicles, []) })
    }
  }, [isOpen, routeToEdit, defaultAirportId, vehicles, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Works out which saved images the admin removed (they were saved before but are not in the form any more)
  function getRemovedImageNames(values: AirportRouteFormValues): string[] {
    const removedNames: string[] = []
    if (!routeToEdit) return removedNames

    for (const savedImage of routeToEdit.images) {
      const isStillKept = values.existingImages.some((image) => image.fileName === savedImage.fileName)
      if (!isStillKept) {
        removedNames.push(savedImage.fileName)
      }
    }
    return removedNames
  }

  // Only runs once every field has passed validation (the schema has already trimmed the text)
  async function saveRoute(values: AirportRouteFormValues) {
    const routeData: NewAirportRoute = {
      airportId: values.airportId,
      name: values.name,
      description: values.description,
      address: values.address,
      prices: buildPricesToSave(values.prices),
      newImages: values.newImages,
      removedImages: getRemovedImageNames(values),
    }

    try {
      let savedRoute: AirportRoute
      if (routeToEdit) {
        savedRoute = await editMutation.mutateAsync({ routeId: routeToEdit.id, route: routeData })
      } else {
        savedRoute = await addMutation.mutateAsync(routeData)
      }
      onSaved(savedRoute, isEditing)
      onClose()
    } catch (error) {
      let message = 'The route could not be saved. Please try again.'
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
      return <Alert variant="error" title="Add a vehicle first" description="Route prices are set per vehicle." />
    }
    return <AirportRoutePricesInput rows={priceRows ?? []} register={register} errors={errors} />
  }

  // Works out what the airport dropdown should show
  function renderAirportSelect() {
    if (airportsQuery.isPending) {
      return <div className="h-11 animate-pulse rounded-xl bg-surface-muted" />
    }
    if (airportsQuery.isError) {
      return <Alert variant="error" title="Airports could not be loaded" description={airportsQuery.error.message} />
    }
    return (
      <SelectInput
        id="routeAirport"
        placeholder="Select an airport"
        options={buildAirportOptions(airportsQuery.data)}
        {...register('airportId')}
        hasError={!!errors.airportId}
      />
    )
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit route' : 'Add route'}
      description="A route belongs to one airport. Add its description, address on Google Maps and the price for each vehicle."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save route"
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
      <form id={FORM_ID} onSubmit={handleSubmit(saveRoute)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Airport" htmlFor="routeAirport" error={errors.airportId?.message}>
          {renderAirportSelect()}
        </FormField>

        <FormField label="Route name" htmlFor="routeName" error={errors.name?.message}>
          <TextInput
            id="routeName"
            placeholder="e.g. Heathrow to Central London"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="routeDescription"
          error={errors.description?.message}
          isOptional
          labelExtra={
            <span className={`text-xs tabular-nums ${descriptionLength > DESCRIPTION_MAX_LENGTH ? 'text-danger' : 'text-muted'}`}>
              {descriptionLength} / {DESCRIPTION_MAX_LENGTH}
            </span>
          }
        >
          <TextArea
            id="routeDescription"
            placeholder="e.g. Meeting point, journey time, what is included"
            {...register('description')}
            hasError={!!errors.description}
          />
        </FormField>

        <FormField label="Address (Google Map)" htmlFor="routeAddress" error={errors.address?.message}>
          {/* Controller connects inputs that aren't a plain text box to the form */}
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <AirportRouteAddressInput
                id="routeAddress"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={!!errors.address}
              />
            )}
          />
        </FormField>

        <FormField label="Images" htmlFor="routeImages" error={errors.newImages?.message} isOptional>
          <Controller
            name="newImages"
            control={control}
            render={({ field: newImagesField }) => (
              <Controller
                name="existingImages"
                control={control}
                render={({ field: existingImagesField }) => (
                  <AirportImagesInput
                    id="routeImages"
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

        <FormField label="Price per vehicle" htmlFor="routePrices" isOptional>
          <div id="routePrices">{renderPrices()}</div>
          <p className="mt-2 text-xs text-muted">Leave a vehicle empty if it is not offered on this route.</p>
        </FormField>
      </form>
    </Modal>
  )
}
