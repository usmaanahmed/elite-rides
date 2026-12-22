import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { ImageUpload } from '../../../shared/components/inputs/ImageUpload'
import { SelectInput } from '../../../shared/components/inputs/SelectInput'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { getTodayDateString } from '../../../shared/utils/getTodayDateString'
import { useAddEmployee, useDepartmentOptions, useEditEmployee, useRoleOptions } from '../hooks/useEmployees'
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  NAME_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  employeeFormSchema,
} from '../schemas/employeeFormSchema'
import type { Employee, EmployeeFormValues } from '../types/employee'
import { EmployeeAvatar } from './EmployeeAvatar'

type EmployeeModalProps = {
  isOpen: boolean
  onClose: () => void
  // The employee being edited. null means the modal adds a new one.
  employeeToEdit: Employee | null
  // Called with the saved employee after it has been added or updated
  onSaved: (employee: Employee, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'employee-form'

const emptyFormValues: EmployeeFormValues = {
  name: '',
  email: '',
  password: '',
  dateOfBirth: '',
  roleId: '',
  departmentId: '',
  image: null,
  removeImage: false,
}

// One modal for both adding a new employee and editing an existing one
export function EmployeeModal({ isOpen, onClose, employeeToEdit, onSaved }: EmployeeModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: emptyFormValues,
    mode: 'onTouched',
  })

  const addMutation = useAddEmployee()
  const editMutation = useEditEmployee()
  // Roles and departments must be created first, then they can be picked here
  const rolesQuery = useRoleOptions()
  const departmentsQuery = useDepartmentOptions()

  const isEditing = employeeToEdit !== null
  const removeImage = useWatch({ control, name: 'removeImage' })

  // Every time the modal opens, fill the form with the employee being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen) return
    if (employeeToEdit) {
      reset({
        name: employeeToEdit.name,
        email: employeeToEdit.email,
        password: '',
        dateOfBirth: employeeToEdit.dateOfBirth,
        roleId: employeeToEdit.role.id,
        departmentId: employeeToEdit.department.id,
        image: null,
        removeImage: false,
      })
    } else {
      reset(emptyFormValues)
    }
  }, [isOpen, employeeToEdit, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Only runs once every field has passed validation
  async function saveEmployee(values: EmployeeFormValues) {
    // A new employee must have a password. When editing, no password means "keep the current one".
    if (!isEditing && values.password === '') {
      setError('password', { message: 'Enter a password' })
      return
    }

    try {
      let savedEmployee: Employee
      if (employeeToEdit) {
        savedEmployee = await editMutation.mutateAsync({ employeeId: employeeToEdit.id, employee: values })
      } else {
        savedEmployee = await addMutation.mutateAsync(values)
      }
      onSaved(savedEmployee, isEditing)
      onClose()
    } catch (error) {
      let message = 'The employee could not be saved. Please try again.'
      if (error instanceof Error && error.message) {
        message = error.message
      }
      // 'root' is a form-wide error that isn't tied to one field
      setError('root', { message })
    }
  }

  // Turns the loaded roles / departments into the options of a dropdown
  const roleOptions = (rolesQuery.data || []).map((role) => ({ value: role.id, label: role.name }))
  const departmentOptions = (departmentsQuery.data || []).map((department) => ({ value: department.id, label: department.name }))

  // Tells the person what to do when there is nothing to pick yet
  let roleHint: string | undefined
  if (rolesQuery.isSuccess && roleOptions.length === 0) {
    roleHint = 'No roles yet. Create a role first on the Roles page.'
  }
  let departmentHint: string | undefined
  if (departmentsQuery.isSuccess && departmentOptions.length === 0) {
    departmentHint = 'No departments yet. Create a department first on the Departments page.'
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit employee' : 'Add employee'}
      description="The employee signs in to the admin with this email and password. Their role decides what they can do."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save employee"
          isSubmitting={isSubmitting}
          canReset={isDirty}
          onReset={() => reset()}
          onCancel={handleClose}
        />
      }
      closeOnBackdropClick={!isDirty}
    >
      {/* noValidate turns off the browser's own validation popups, so only our messages show */}
      <form id={FORM_ID} onSubmit={handleSubmit(saveEmployee)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Name" htmlFor="employeeName" error={errors.name?.message}>
          <TextInput
            id="employeeName"
            placeholder="e.g. Ayesha Khan"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Email" htmlFor="employeeEmail" error={errors.email?.message}>
            <TextInput
              id="employeeEmail"
              type="email"
              placeholder="name@company.com"
              autoComplete="off"
              {...register('email')}
              hasError={!!errors.email}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="employeePassword"
            error={errors.password?.message}
            hint={isEditing ? 'Leave empty to keep the current password' : `At least ${PASSWORD_MIN_LENGTH} characters`}
          >
            <TextInput
              id="employeePassword"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              hasError={!!errors.password}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Role" htmlFor="employeeRole" error={errors.roleId?.message} hint={roleHint}>
            <SelectInput
              id="employeeRole"
              placeholder="Select a role"
              options={roleOptions}
              {...register('roleId')}
              hasError={!!errors.roleId}
            />
          </FormField>

          <FormField label="Department" htmlFor="employeeDepartment" error={errors.departmentId?.message} hint={departmentHint}>
            <SelectInput
              id="employeeDepartment"
              placeholder="Select a department"
              options={departmentOptions}
              {...register('departmentId')}
              hasError={!!errors.departmentId}
            />
          </FormField>
        </div>

        <FormField label="Date of birth" htmlFor="employeeDateOfBirth" error={errors.dateOfBirth?.message} isOptional>
          {/* The browser's own calendar. max stops picking a day in the future. */}
          <TextInput
            id="employeeDateOfBirth"
            type="date"
            max={getTodayDateString()}
            {...register('dateOfBirth')}
            hasError={!!errors.dateOfBirth}
          />
        </FormField>

        <FormField label="Image" htmlFor="employeeImage" error={errors.image?.message} isOptional>
          {/* Controller connects inputs that aren't a plain text box to the form */}
          <Controller
            name="image"
            control={control}
            render={({ field }) => (
              <ImageUpload
                id="employeeImage"
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={!!errors.image}
                accept={ALLOWED_IMAGE_TYPES.join(',')}
                hint={`JPG, PNG or WEBP · up to ${MAX_IMAGE_SIZE_MB} MB`}
              />
            )}
          />

          {/* The saved image, with a way to remove it */}
          {isEditing && employeeToEdit && employeeToEdit.imageUrl && (
            <div className="mt-3 flex items-center gap-3 text-xs text-muted">
              <EmployeeAvatar name={employeeToEdit.name} imageUrl={removeImage ? null : employeeToEdit.imageUrl} />
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={removeImage}
                  onChange={(event) => setValue('removeImage', event.target.checked, { shouldDirty: true })}
                  className="size-4 accent-accent"
                />
                Remove the current image
              </label>
            </div>
          )}
        </FormField>
      </form>
    </Modal>
  )
}
