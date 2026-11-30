import { Trash2 } from 'lucide-react'
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { Card } from '../../../shared/components/cards/Card'
import { FormField } from '../../../shared/components/forms/FormField'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { RichTextEditor } from '../../blogs/components/editor/RichTextEditor'
import { HEADING_MAX_LENGTH } from '../schemas/privacyPolicyFormSchema'
import type { PrivacyPolicyFormValues } from '../types/privacyPolicy'

type PrivacyPolicySectionCardProps = {
  // Position of this section in the list (0 = first)
  index: number
  register: UseFormRegister<PrivacyPolicyFormValues>
  control: Control<PrivacyPolicyFormValues>
  errors: FieldErrors<PrivacyPolicyFormValues>
  onRemove: () => void
  // Uploads an image from inside the editor and gives back its link
  onUploadImage: (file: File) => Promise<string>
}

// One section of the form: a heading input and a rich text content box
export function PrivacyPolicySectionCard({ index, register, control, errors, onRemove, onUploadImage }: PrivacyPolicySectionCardProps) {
  const sectionErrors = errors.sections?.[index]

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">Section {index + 1}</h2>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove section ${index + 1}`}
          className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 className="size-4" strokeWidth={2} />
        </button>
      </div>

      <div className="mt-4 space-y-5">
        <FormField label="Heading" htmlFor={`privacyPolicy-heading-${index}`} error={sectionErrors?.heading?.message}>
          <TextInput
            id={`privacyPolicy-heading-${index}`}
            placeholder="e.g. Cancellations and refunds"
            maxLength={HEADING_MAX_LENGTH}
            hasError={!!sectionErrors?.heading}
            {...register(`sections.${index}.heading`)}
          />
        </FormField>

        <FormField label="Content" htmlFor={`privacyPolicy-content-${index}`} error={sectionErrors?.content?.message}>
          <Controller
            name={`sections.${index}.content`}
            control={control}
            render={({ field }) => (
              <RichTextEditor
                id={`privacyPolicy-content-${index}`}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onUploadImage={onUploadImage}
                placeholder="Write the content of this section…"
                hasError={!!sectionErrors?.content}
              />
            )}
          />
        </FormField>
      </div>
    </Card>
  )
}
