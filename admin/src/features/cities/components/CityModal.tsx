import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { TextArea } from '../../../shared/components/inputs/TextArea'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useAddCity, useEditCity } from '../hooks/useCities'
import { cityFormSchema, DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH } from '../schemas/cityFormSchema'
import type { City, CityFormValues, NewCity } from '../types/city'
import { CityAddressInput } from './CityAddressInput'
import { CityImagesInput } from './CityImagesInput'

type CityModalProps = {
  isOpen: boolean
  onClose: () => void
  // The city being edited. null means the modal adds a new one.
  cityToEdit: City | null
  // Called with the saved city after it has been added or updated
  onSaved: (city: City, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'city-form'

const emptyFormValues: CityFormValues = {
  name: '',
  address: '',
  description: '',
  existingImages: [],
  newImages: [],
}

// One modal for both adding a new city and editing an existing one
export function CityModal({ isOpen, onClose, cityToEdit, onSaved }: CityModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CityFormValues>({
    resolver: zodResolver(cityFormSchema),
    defaultValues: emptyFormValues,
    // Check a field once the user leaves it, then re-check it live as they fix it
    mode: 'onTouched',
  })

  // Read the description as it is typed (for the character counter)
  const watchedDescription = useWatch({ control, name: 'description' })
  let descriptionLength = 0
  if (watchedDescription) {
    descriptionLength = watchedDescription.length
  }

  const addMutation = useAddCity()
  const editMutation = useEditCity()

  const isEditing = cityToEdit !== null

  // Every time the modal opens, fill the form with the city being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen) return
    if (cityToEdit) {
      reset({
        name: cityToEdit.name,
        address: cityToEdit.address,
        description: cityToEdit.description,
        existingImages: cityToEdit.images,
        newImages: [],
      })
    } else {
      reset(emptyFormValues)
    }
  }, [isOpen, cityToEdit, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Works out which saved images the admin removed (they were saved before but are not in the form any more)
  function getRemovedImageNames(values: CityFormValues): string[] {
    const removedNames: string[] = []
    if (!cityToEdit) return removedNames

    for (const savedImage of cityToEdit.images) {
      const isStillKept = values.existingImages.some((image) => image.fileName === savedImage.fileName)
      if (!isStillKept) {
        removedNames.push(savedImage.fileName)
      }
    }
    return removedNames
  }

  // Only runs once every field has passed validation (the schema has already trimmed the text)
  async function saveCity(values: CityFormValues) {
    const cityData: NewCity = {
      name: values.name,
      address: values.address,
      description: values.description,
      newImages: values.newImages,
      removedImages: getRemovedImageNames(values),
    }

    try {
      let savedCity: City
      if (cityToEdit) {
        savedCity = await editMutation.mutateAsync({ cityId: cityToEdit.id, city: cityData })
      } else {
        savedCity = await addMutation.mutateAsync(cityData)
      }
      onSaved(savedCity, isEditing)
      onClose()
    } catch (error) {
      let message = 'The city could not be saved. Please try again.'
      if (error instanceof Error && error.message) {
        message = error.message
      }
      // 'root' is a form-wide error that isn't tied to one field
      setError('root', { message })
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit city' : 'Add city'}
      description="The city name, its location on Google Maps (the pickup of every route of this city), a description and photos. Routes and prices are added on the City Routes page."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save city"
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
      <form id={FORM_ID} onSubmit={handleSubmit(saveCity)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="City name" htmlFor="cityName" error={errors.name?.message}>
          <TextInput
            id="cityName"
            placeholder="e.g. Manchester"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <FormField label="Location (Google Map)" htmlFor="cityAddress" error={errors.address?.message}>
          {/* Controller connects inputs that aren't a plain text box to the form */}
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <CityAddressInput
                id="cityAddress"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={!!errors.address}
              />
            )}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="cityDescription"
          error={errors.description?.message}
          isOptional
          labelExtra={
            <span className={`text-xs tabular-nums ${descriptionLength > DESCRIPTION_MAX_LENGTH ? 'text-danger' : 'text-muted'}`}>
              {descriptionLength} / {DESCRIPTION_MAX_LENGTH}
            </span>
          }
        >
          <TextArea
            id="cityDescription"
            placeholder="e.g. A few lines about the city and the transfers you offer from here"
            {...register('description')}
            hasError={!!errors.description}
          />
        </FormField>

        <FormField label="Images" htmlFor="cityImages" error={errors.newImages?.message} isOptional>
          {/* Controller connects inputs that aren't a plain text box to the form */}
          <Controller
            name="newImages"
            control={control}
            render={({ field: newImagesField }) => (
              <Controller
                name="existingImages"
                control={control}
                render={({ field: existingImagesField }) => (
                  <CityImagesInput
                    id="cityImages"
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
      </form>
    </Modal>
  )
}
