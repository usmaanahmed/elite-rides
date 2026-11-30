import { zodResolver } from '@hookform/resolvers/zod'
import { FileText, Plus, Save } from 'lucide-react'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useUploadBlogImage } from '../../blogs/hooks/useBlogs'
import { useSavePrivacyPolicy } from '../hooks/usePrivacyPolicy'
import { privacyPolicyFormSchema } from '../schemas/privacyPolicyFormSchema'
import type { PrivacyPolicy, PrivacyPolicyFormValues } from '../types/privacyPolicy'
import { PrivacyPolicySectionCard } from './PrivacyPolicySectionCard'

type PrivacyPolicyFormProps = {
  // The sections saved on the server (empty list the first time)
  privacyPolicy: PrivacyPolicy
}

// A new, empty section
const emptySection = { heading: '', content: '' }

// The form: a list of sections (heading + rich text), with a "+" button to add more
export function PrivacyPolicyForm({ privacyPolicy }: PrivacyPolicyFormProps) {
  // React Compiler can cache React Hook Form's changing formState (errors) and show stale errors, so skip it here
  'use no memo'

  const sectionsFromServer = privacyPolicy.sections.map((section) => ({
    heading: section.heading,
    content: section.content,
  }))

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PrivacyPolicyFormValues>({
    resolver: zodResolver(privacyPolicyFormSchema),
    defaultValues: { sections: sectionsFromServer },
    mode: 'onTouched',
  })

  // The list of sections inside the form (add / remove)
  const sectionRows = useFieldArray({ control, name: 'sections' })

  const saveMutation = useSavePrivacyPolicy()
  const uploadImageMutation = useUploadBlogImage()

  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Uploads an image from inside the editor and gives back its link
  async function uploadEditorImage(file: File): Promise<string> {
    const image = await uploadImageMutation.mutateAsync(file)
    return image.url
  }

  async function onSubmit(values: PrivacyPolicyFormValues) {
    setSuccessMessage(null)
    try {
      await saveMutation.mutateAsync(values)
      setSuccessMessage('The Privacy Policy were saved')
    } catch {
      // The error is shown above the sections
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <PageHeader
        title="Privacy Policy"
        description="Add sections with a heading and content. They show on the Privacy Policy page of the website."
        actions={
          <>
            <Button variant="secondary" icon={Plus} onClick={() => sectionRows.append(emptySection)}>
              Add section
            </Button>
            <Button type="submit" icon={Save} isLoading={isSubmitting}>
              Save
            </Button>
          </>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}
      {saveMutation.isError && (
        <Alert variant="error" title="Could not save" description={saveMutation.error.message} className="mt-6" />
      )}

      <div className="mt-8 space-y-4">
        {sectionRows.fields.length === 0 && (
          <EmptyStateCard
            icon={FileText}
            title="No sections yet"
            description="Click the plus button to add a section with a heading and content."
            action={
              <Button variant="secondary" icon={Plus} onClick={() => sectionRows.append(emptySection)}>
                Add section
              </Button>
            }
          />
        )}

        {sectionRows.fields.map((field, index) => (
          <PrivacyPolicySectionCard
            key={field.id}
            index={index}
            register={register}
            control={control}
            errors={errors}
            onRemove={() => sectionRows.remove(index)}
            onUploadImage={uploadEditorImage}
          />
        ))}

        {sectionRows.fields.length > 0 && (
          <button
            type="button"
            onClick={() => sectionRows.append(emptySection)}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-sm font-semibold text-muted transition-colors hover:border-accent/50 hover:text-accent"
          >
            <Plus className="size-4" strokeWidth={2} />
            Add section
          </button>
        )}
      </div>
    </form>
  )
}
