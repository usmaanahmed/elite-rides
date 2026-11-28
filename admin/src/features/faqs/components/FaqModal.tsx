import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { FormField } from '../../../shared/components/forms/FormField'
import { FormModalFooter } from '../../../shared/components/forms/FormModalFooter'
import { TextArea } from '../../../shared/components/inputs/TextArea'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { Modal } from '../../../shared/components/modals/Modal'
import { useAddFaq, useEditFaq } from '../hooks/useFaqs'
import {
  ANSWER_MAX_LENGTH,
  faqFormSchema,
  HEADING_MAX_LENGTH,
  QUESTION_MAX_LENGTH,
} from '../schemas/faqFormSchema'
import type { Faq, NewFaq, NewFaqItem } from '../types/faq'
import { FaqIconPicker } from './FaqIconPicker'

type FaqModalProps = {
  isOpen: boolean
  onClose: () => void
  // The FAQ heading being edited. null means the modal adds a new one.
  faqToEdit: Faq | null
  // Called with the saved FAQ heading after it has been added or updated
  onSaved: (faq: Faq, wasEdit: boolean) => void
}

// Lets the footer's Save button (which sits outside the <form>) submit the form
const FORM_ID = 'faq-form'

const emptyQuestion: NewFaqItem = { question: '', answer: '' }

const emptyFormValues: NewFaq = { heading: '', icon: 'help', faqs: [emptyQuestion] }

// One modal for both adding a new FAQ heading (with its questions) and editing an existing one
export function FaqModal({ isOpen, onClose, faqToEdit, onSaved }: FaqModalProps) {
  // React Compiler can cache React Hook Form's changing formState (errors, isDirty) and show stale errors, so skip it here
  'use no memo'

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<NewFaq>({
    resolver: zodResolver(faqFormSchema),
    defaultValues: emptyFormValues,
    // Check a field once the user leaves it, then re-check it live as they fix it
    mode: 'onTouched',
  })

  // The list of questions inside the form (add / remove rows)
  const questionRows = useFieldArray({ control, name: 'faqs' })

  const addMutation = useAddFaq()
  const editMutation = useEditFaq()

  const isEditing = faqToEdit !== null

  // Every time the modal opens, fill the form with the FAQ being edited (or empty for a new one)
  useEffect(() => {
    if (!isOpen) return
    if (faqToEdit) {
      const questions: NewFaqItem[] = []
      for (const item of faqToEdit.faqs) {
        questions.push({ question: item.question, answer: item.answer })
      }
      reset({ heading: faqToEdit.heading, icon: faqToEdit.icon, faqs: questions })
    } else {
      reset(emptyFormValues)
    }
  }, [isOpen, faqToEdit, reset])

  function handleClose() {
    // Don't allow closing halfway through saving
    if (isSubmitting) return
    onClose()
  }

  // Only runs once every field has passed validation
  async function saveFaq(values: NewFaq) {
    try {
      let savedFaq: Faq
      if (faqToEdit) {
        savedFaq = await editMutation.mutateAsync({ faqId: faqToEdit.id, faq: values })
      } else {
        savedFaq = await addMutation.mutateAsync(values)
      }
      onSaved(savedFaq, isEditing)
      onClose()
    } catch (error) {
      let message = 'The FAQ could not be saved. Please try again.'
      if (error instanceof Error && error.message) {
        message = error.message
      }
      // 'root' is a form-wide error that isn't tied to one field
      setError('root', { message })
    }
  }

  // "Add at least one FAQ" error (shows when every question row was removed)
  let questionsError = ''
  if (errors.faqs?.root?.message) {
    questionsError = errors.faqs.root.message
  } else if (errors.faqs?.message) {
    questionsError = errors.faqs.message
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit FAQ heading' : 'Add FAQ heading'}
      description="A heading with an icon, and the questions under it. It shows on the website."
      footer={
        <FormModalFooter
          formId={FORM_ID}
          submitLabel="Save FAQs"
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
      <form id={FORM_ID} onSubmit={handleSubmit(saveFaq)} noValidate className="space-y-6">
        {errors.root?.message && <Alert variant="error" title={errors.root.message} />}

        <FormField label="Heading" htmlFor="faqHeading" error={errors.heading?.message}>
          <TextInput
            id="faqHeading"
            placeholder="e.g. Payments & Pricing"
            autoComplete="off"
            maxLength={HEADING_MAX_LENGTH}
            {...register('heading')}
            hasError={!!errors.heading}
          />
        </FormField>

        <FormField label="Icon" htmlFor="faqIcon" error={errors.icon?.message}>
          <Controller
            control={control}
            name="icon"
            render={({ field }) => <FaqIconPicker value={field.value} onChange={field.onChange} />}
          />
        </FormField>

        {/* The questions under this heading */}
        <div>
          <p className="text-sm font-semibold text-ink">Questions under this heading</p>

          <div className="mt-3 space-y-4">
            {questionRows.fields.map((row, index) => (
              <div key={row.id} className="space-y-4 rounded-2xl border border-line bg-surface-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Question {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => questionRows.remove(index)}
                    aria-label={`Remove question ${index + 1}`}
                    title="Remove question"
                    className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-nav-hover hover:text-danger"
                  >
                    <Trash2 className="size-4" strokeWidth={1.75} />
                  </button>
                </div>

                <FormField
                  label="Question"
                  htmlFor={`faqQuestion${index}`}
                  error={errors.faqs?.[index]?.question?.message}
                >
                  <TextInput
                    id={`faqQuestion${index}`}
                    placeholder="e.g. How do I change my booking?"
                    autoComplete="off"
                    maxLength={QUESTION_MAX_LENGTH}
                    {...register(`faqs.${index}.question`)}
                    hasError={!!errors.faqs?.[index]?.question}
                  />
                </FormField>

                <FormField
                  label="Answer"
                  htmlFor={`faqAnswer${index}`}
                  error={errors.faqs?.[index]?.answer?.message}
                >
                  <TextArea
                    id={`faqAnswer${index}`}
                    rows={4}
                    placeholder="Write the answer customers will see"
                    maxLength={ANSWER_MAX_LENGTH}
                    {...register(`faqs.${index}.answer`)}
                    hasError={!!errors.faqs?.[index]?.answer}
                  />
                </FormField>
              </div>
            ))}
          </div>

          {questionsError && <p className="mt-2 text-sm text-danger">{questionsError}</p>}

          <Button variant="secondary" icon={Plus} onClick={() => questionRows.append(emptyQuestion)} className="mt-4">
            Add another question
          </Button>
        </div>
      </form>
    </Modal>
  )
}
