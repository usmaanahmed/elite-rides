import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { ImageUpload } from '../../../shared/components/inputs/ImageUpload'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useAddPartner, useEditPartner } from '../hooks/usePartners'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_MB, NAME_MAX_LENGTH, partnerFormSchema } from '../schemas/partnerFormSchema'
import type { NewPartner, Partner, PartnerFormValues } from '../types/partner'

type PartnerModalProps = {
  isOpen: boolean
  onClose: () => void
  // The partner being edited. null means the modal adds a new one.
  partnerToEdit: Partner | null
  // Called with the saved partner after it has been added or updated
  onSaved: (partner: Partner, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'partner-form'

const emptyFormValues: PartnerFormValues = { name: '', logo: null }

// One modal for both adding a new partner and editing an existing one
export function PartnerModal({ isOpen, onClose, partnerToEdit, onSaved }: PartnerModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerFormSchema),
    defaultValues: emptyFormValues,
    // Check a field once the user leaves it, then re-check it live as they fix it
    mode: 'onTouched',
  })

  const addMutation = useAddPartner()
  const editMutation = useEditPartner()

  const isEditing = partnerToEdit !== null

  // Every time the modal opens, fill the form with the partner being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen) return
    if (partnerToEdit) {
      reset({ name: partnerToEdit.name, logo: null })
    } else {
      reset(emptyFormValues)
    }
  }, [isOpen, partnerToEdit, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Only runs once every field has passed validation (the schema has already trimmed the text)
  async function savePartner(values: PartnerFormValues) {
    // A new partner must have a logo. When editing, no logo means "keep the saved one".
    if (!isEditing && values.logo === null) {
      setError('logo', { message: 'Choose the partner logo' })
      return
    }

    const partnerData: NewPartner = { name: values.name, logo: values.logo }

    try {
      let savedPartner: Partner
      if (partnerToEdit) {
        savedPartner = await editMutation.mutateAsync({ partnerId: partnerToEdit.id, partner: partnerData })
      } else {
        savedPartner = await addMutation.mutateAsync(partnerData)
      }
      onSaved(savedPartner, isEditing)
      onClose()
    } catch (error) {
      let message = 'The partner could not be saved. Please try again.'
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
      title={isEditing ? 'Edit partner' : 'Add partner'}
      description="The partner's name and logo. Partners are shown on the website in the Partner With Us section."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save partner"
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
      <form id={FORM_ID} onSubmit={handleSubmit(savePartner)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Partner name" htmlFor="partnerName" error={errors.name?.message}>
          <TextInput
            id="partnerName"
            placeholder="e.g. Heathrow Express"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <FormField
          label="Partner logo"
          htmlFor="partnerLogo"
          error={errors.logo?.message}
          isOptional={isEditing}
        >
          {/* Controller connects inputs that aren't a plain text box to the form */}
          <Controller
            name="logo"
            control={control}
            render={({ field }) => (
              <ImageUpload
                id="partnerLogo"
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={!!errors.logo}
                accept={ALLOWED_IMAGE_TYPES.join(',')}
                hint={
                  isEditing
                    ? `Leave empty to keep the current logo · JPG, PNG or WEBP · up to ${MAX_IMAGE_SIZE_MB} MB`
                    : `JPG, PNG or WEBP · up to ${MAX_IMAGE_SIZE_MB} MB`
                }
              />
            )}
          />
          {isEditing && partnerToEdit && (
            <div className="mt-3 flex items-center gap-3 text-xs text-muted">
              <img
                src={partnerToEdit.logoUrl}
                alt={partnerToEdit.name}
                className="h-12 w-20 rounded-lg border border-line bg-surface-muted object-contain p-1"
              />
              Current logo
            </div>
          )}
        </FormField>
      </form>
    </Modal>
  )
}
