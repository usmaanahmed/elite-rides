import { FileText, Upload } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { FieldError } from '../../booking/components/FieldError'
import { ALLOWED_DOCUMENT_TYPES, DRIVER_DOCUMENT_GROUPS, MAX_DOCUMENT_SIZE_MB } from '../constants/driverDocuments'
import type { DriverDocumentFiles, DriverDocumentKey } from '../types/driver'
import { DriverStepCard } from './DriverStepCard'

type DriverDocumentsFormProps = {
  // Files chosen before (when the driver comes back with the Back button)
  defaultFiles: DriverDocumentFiles
  onBack: () => void
  // Called with the files when all 7 are chosen and valid
  onNext: (files: DriverDocumentFiles) => void
}

// Checks one file. Gives back an error message, or '' when the file is fine.
function checkFile(file: File | null): string {
  if (!file) {
    return 'Please upload this document'
  }
  if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
    return 'Use a JPG, PNG, WEBP or PDF file'
  }
  if (file.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024) {
    return `File must be ${MAX_DOCUMENT_SIZE_MB} MB or smaller`
  }
  return ''
}

// Step 3 of "Drive with us": upload the 7 documents
export function DriverDocumentsForm({ defaultFiles, onBack, onNext }: DriverDocumentsFormProps) {
  const [files, setFiles] = useState<DriverDocumentFiles>(defaultFiles)
  // Error message of each document (a missing key = no error)
  const [errors, setErrors] = useState<Partial<Record<DriverDocumentKey, string>>>({})

  function chooseFile(key: DriverDocumentKey, event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0] ?? null
    setFiles({ ...files, [key]: file })
    setErrors({ ...errors, [key]: checkFile(file) })
  }

  function submitDocuments(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()

    const newErrors: Partial<Record<DriverDocumentKey, string>> = {}
    let hasError = false
    for (const group of DRIVER_DOCUMENT_GROUPS) {
      for (const item of group.items) {
        const message = checkFile(files[item.key])
        if (message !== '') {
          newErrors[item.key] = message
          hasError = true
        }
      }
    }
    setErrors(newErrors)

    if (!hasError) {
      onNext(files)
    }
  }

  return (
    <DriverStepCard
      icon={FileText}
      title="Documents"
      subtitle={`Upload clear copies of the documents below (up to ${MAX_DOCUMENT_SIZE_MB} MB each). All documents must be valid and up to date.`}
      stepNumber={3}
      onSubmit={submitDocuments}
      onBack={onBack}
      submitLabel="Next Step"
    >
      <div className="space-y-7">
        {DRIVER_DOCUMENT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-accent-bright">{group.title}</h3>
            <div className="space-y-4">
              {group.items.map((item) => {
                const inputId = 'driver-doc-' + item.key
                const chosenFile = files[item.key]
                return (
                  <div key={item.key}>
                    <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-white">
                      {item.label} <span className="text-accent">*</span>
                    </label>
                    <label
                      htmlFor={inputId}
                      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/25 bg-white/5 px-4 py-2 text-sm text-white/80 hover:border-accent"
                    >
                      <Upload className="size-4 shrink-0 text-accent" />
                      <span className="truncate">{chosenFile ? chosenFile.name : 'Choose a file (JPG, PNG, WEBP or PDF)'}</span>
                    </label>
                    <input
                      id={inputId}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={(event) => chooseFile(item.key, event)}
                      className="sr-only"
                    />
                    <FieldError id={inputId + '-error'} message={errors[item.key]} />
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </DriverStepCard>
  )
}
