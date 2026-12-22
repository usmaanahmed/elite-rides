import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { TextArea } from '../../../shared/components/inputs/TextArea'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useAddDepartment, useEditDepartment } from '../hooks/useDepartments'
import { DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH, departmentFormSchema } from '../schemas/departmentFormSchema'
import type { Department, DepartmentFormValues } from '../types/department'

type DepartmentModalProps = {
  isOpen: boolean
  onClose: () => void
  // The department being edited. null means the modal adds a new one.
  departmentToEdit: Department | null
  // Called with the saved department after it has been added or updated
  onSaved: (department: Department, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'department-form'

const emptyFormValues: DepartmentFormValues = { name: '', description: '' }

// One modal for both adding a new department and editing an existing one
export function DepartmentModal({ isOpen, onClose, departmentToEdit, onSaved }: DepartmentModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: emptyFormValues,
    mode: 'onTouched',
  })

  const addMutation = useAddDepartment()
  const editMutation = useEditDepartment()

  const isEditing = departmentToEdit !== null

  // Every time the modal opens, fill the form with the department being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen) return
    if (departmentToEdit) {
      reset({ name: departmentToEdit.name, description: departmentToEdit.description })
    } else {
      reset(emptyFormValues)
    }
  }, [isOpen, departmentToEdit, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Only runs once every field has passed validation
  async function saveDepartment(values: DepartmentFormValues) {
    try {
      let savedDepartment: Department
      if (departmentToEdit) {
        savedDepartment = await editMutation.mutateAsync({ departmentId: departmentToEdit.id, department: values })
      } else {
        savedDepartment = await addMutation.mutateAsync(values)
      }
      onSaved(savedDepartment, isEditing)
      onClose()
    } catch (error) {
      let message = 'The department could not be saved. Please try again.'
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
      title={isEditing ? 'Edit department' : 'Add department'}
      description="Departments group your employees, e.g. Operations or Accounts."
      size="small"
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save department"
          isSubmitting={isSubmitting}
          canReset={isDirty}
          onReset={() => reset()}
          onCancel={handleClose}
        />
      }
      closeOnBackdropClick={!isDirty}
    >
      {/* noValidate turns off the browser's own validation popups, so only our messages show */}
      <form id={FORM_ID} onSubmit={handleSubmit(saveDepartment)} noValidate className="space-y-5">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Department name" htmlFor="departmentName" error={errors.name?.message}>
          <TextInput
            id="departmentName"
            placeholder="e.g. Operations"
            autoComplete="off"
            maxLength={NAME_MAX_LENGTH}
            {...register('name')}
            hasError={!!errors.name}
          />
        </FormField>

        <FormField label="Description" htmlFor="departmentDescription" error={errors.description?.message} isOptional>
          <TextArea
            id="departmentDescription"
            rows={3}
            maxLength={DESCRIPTION_MAX_LENGTH}
            placeholder="What this department does"
            {...register('description')}
            hasError={!!errors.description}
          />
        </FormField>
      </form>
    </Modal>
  )
}
