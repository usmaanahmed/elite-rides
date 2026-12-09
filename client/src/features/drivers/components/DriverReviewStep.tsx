import { ClipboardCheck } from 'lucide-react'
import type { FormEvent } from 'react'
import { DRIVER_DOCUMENT_GROUPS } from '../constants/driverDocuments'
import type { DriverApplication } from '../types/driver'
import { DriverStepCard } from './DriverStepCard'

type DriverReviewStepProps = {
  application: DriverApplication
  onBack: () => void
  // Called when the driver presses Submit
  onSubmit: () => void
  isSubmitting: boolean
  // Error from the server (e.g. phone number already used). '' = none.
  errorMessage: string
}

type ReviewRowProps = {
  label: string
  value: string
}

// One "label: value" line of the summary
function ReviewRow({ label, value }: ReviewRowProps) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-white/10 py-2 sm:flex-row sm:gap-4">
      <dt className="text-sm text-white/60 sm:w-48 sm:shrink-0">{label}</dt>
      <dd className="text-sm font-medium text-white">{value || '–'}</dd>
    </div>
  )
}

// Step 4 of "Drive with us": everything the driver entered, to check before sending
export function DriverReviewStep({ application, onBack, onSubmit, isSubmitting, errorMessage }: DriverReviewStepProps) {
  const { personal, driving, documents } = application

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    onSubmit()
  }

  return (
    <DriverStepCard
      icon={ClipboardCheck}
      title="Review & Submit"
      subtitle="Check your details. Use Back if anything needs to change."
      stepNumber={4}
      onSubmit={handleSubmit}
      onBack={onBack}
      submitLabel="Submit Application"
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
    >

      <h3 className="text-sm font-bold uppercase tracking-wide text-accent-bright">Personal Details</h3>
      <dl className="mb-6 mt-2">
        <ReviewRow label="Full name" value={personal.fullName} />
        <ReviewRow label="Phone" value={personal.phone} />
        <ReviewRow label="Email" value={personal.email} />
        <ReviewRow label="City" value={personal.city} />
        <ReviewRow label="Preferred language" value={personal.preferredLanguage} />
        <ReviewRow label="Languages spoken" value={personal.languages.join(', ')} />
        <ReviewRow label="Airports" value={personal.airports.join(', ')} />
      </dl>

      <h3 className="text-sm font-bold uppercase tracking-wide text-accent-bright">Driving Information</h3>
      <dl className="mb-6 mt-2">
        <ReviewRow label="Vehicle type" value={driving.vehicleType} />
        <ReviewRow label="Make & model" value={driving.vehicleMakeModel} />
        <ReviewRow label="Colour" value={driving.vehicleColour} />
        <ReviewRow label="Year" value={driving.vehicleYear} />
        <ReviewRow label="Registration number" value={driving.registrationNumber} />
      </dl>

      <h3 className="text-sm font-bold uppercase tracking-wide text-accent-bright">Documents</h3>
      <dl className="mt-2">
        {DRIVER_DOCUMENT_GROUPS.map((group) =>
          group.items.map((item) => (
            <ReviewRow key={item.key} label={item.label} value={documents[item.key]?.name ?? ''} />
          )),
        )}
      </dl>

      {isSubmitting && (
        <p role="status" className="mt-6 rounded-xl border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-white">
          Uploading your documents. This can take a minute or two for large files. Please keep this page open.
        </p>
      )}
    </DriverStepCard>
  )
}
