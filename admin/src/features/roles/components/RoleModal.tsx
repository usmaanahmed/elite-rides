import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { TextArea } from '../../../shared/components/inputs/TextArea'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useAddRole, useEditRole, usePermissionOptions } from '../hooks/useRoles'
import { DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH, roleFormSchema } from '../schemas/roleFormSchema'
import type { Role, RoleFormValues } from '../types/role'
import { PermissionMatrix } from './PermissionMatrix'

type RoleModalProps = {
  isOpen: boolean
  onClose: () => void
  // The role being edited. null means the modal adds a new one.
  roleToEdit: Role | null
  // Called with the saved role after it has been added or updated
  onSaved: (role: Role, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'role-form'

const emptyFormValues: RoleFormValues = { name: '', description: '', permissions: [] }

// One modal for both adding a new role and editing an existing one
export function RoleModal({ isOpen, onClose, roleToEdit, onSaved }: RoleModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: emptyFormValues,
    mode: 'onTouched',
  })

  const addMutation = useAddRole()
  const editMutation = useEditRole()
  const optionsQuery = usePermissionOptions()

  const isEditing = roleToEdit !== null

  // Every time the modal opens, fill the form with the role being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen) return
    if (roleToEdit) {
      reset({ name: roleToEdit.name, description: roleToEdit.description, permissions: roleToEdit.permissions })
    } else {
      reset(emptyFormValues)
    }
  }, [isOpen, roleToEdit, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Only runs once every field has passed validation
  async function saveRole(values: RoleFormValues) {
    try {
      let savedRole: Role
      if (roleToEdit) {
        savedRole = await editMutation.mutateAsync({ roleId: roleToEdit.id, role: values })
      } else {
        savedRole = await addMutation.mutateAsync(values)
      }
      onSaved(savedRole, isEditing)
      onClose()
    } catch (error) {
      let message = 'The role could not be saved. Please try again.'
      if (error instanceof Error && error.message) {
        message = error.message
      }
      // 'root' is a form-wide error that isn't tied to one field
      setError('root', { message })
    }
  }

  function renderPermissions() {
    if (optionsQuery.isPending) {
      return <div className="h-40 animate-pulse rounded-xl bg-surface-muted" />
    }
    if (optionsQuery.isError) {
      return <Alert variant="error" title="Permissions could not be loaded" description={optionsQuery.error.message} />
    }

    return (
      // Controller connects inputs that aren't a plain text box to the form
      <Controller
        name="permissions"
        control={control}
        render={({ field }) => (
          <PermissionMatrix
            options={optionsQuery.data}
            value={field.value}
            onChange={(permissions) => {
              field.onChange(permissions)
              field.onBlur()
            }}
          />
        )}
      />
    )
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit role' : 'Add role'}
      description="Choose what people with this role are allowed to see and do."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save role"
          isSubmitting={isSubmitting}
          canReset={isDirty}
          onReset={() => reset()}
          onCancel={handleClose}
        />
      }
      closeOnBackdropClick={!isDirty}
    >
      {/* noValidate turns off the browser's own validation popups, so only our messages show */}
      <form id={FORM_ID} onSubmit={handleSubmit(saveRole)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Role name" htmlFor="roleName" error={errors.name?.message}>
          <TextInput
            id="roleName"
            placeholder="e.g. Booking Manager"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <FormField label="Description" htmlFor="roleDescription" error={errors.description?.message} isOptional>
          <TextArea
            id="roleDescription"
            rows={2}
            maxLength={DESCRIPTION_MAX_LENGTH}
            placeholder="What this role is for"
            {...register('description')}
            hasError={!!errors.description}
          />
        </FormField>

        <FormField
          label="Permissions"
          htmlFor="rolePermissions"
          error={errors.permissions?.message}
          hint="Tick view to let the role open a page. Create, edit and delete also need view, so it is ticked for you."
        >
          <div id="rolePermissions">{renderPermissions()}</div>
        </FormField>
      </form>
    </Modal>
  )
}
