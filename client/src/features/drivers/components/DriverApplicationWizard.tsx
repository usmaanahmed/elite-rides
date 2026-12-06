import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useSendDriverApplication } from '../hooks/useSendDriverApplication'
import type { DriverApplication, DriverDocumentFiles, DriverDrivingValues, DriverPersonalValues } from '../types/driver'
import { DriverDocumentsForm } from './DriverDocumentsForm'
import { DriverDrivingInfoForm } from './DriverDrivingInfoForm'
import { DriverPersonalDetailsForm } from './DriverPersonalDetailsForm'
import { DriverReviewStep } from './DriverReviewStep'
import { DriverStepsBar } from './DriverStepsBar'

// Empty form, used when the page opens
const EMPTY_APPLICATION: DriverApplication = {
  personal: {
    fullName: '',
    phone: '',
    pin: '',
    confirmPin: '',
    email: '',
    city: '',
    preferredLanguage: '',
    languages: [],
    areaName: '',
    postcode: '',
    address: '',
  },
  driving: {
    vehicleType: '',
    vehicleMakeModel: '',
    vehicleColour: '',
    vehicleYear: '',
    registrationNumber: '',
    licenceNumber: '',
  },
  documents: {
    licenceFront: null,
    licenceBack: null,
    v5cLogbook: null,
    motCertificate: null,
    driverPcoLicence: null,
    vehiclePcoLicence: null,
    pcoDriverBadge: null,
  },
}

// The 4 steps of "Drive with us". The answers of every step are kept here, so Back never loses them.
// Nothing is sent to the server until "Submit Application" on step 4.
export function DriverApplicationWizard() {
  const [currentStep, setCurrentStep] = useState(1)
  const [application, setApplication] = useState<DriverApplication>(EMPTY_APPLICATION)
  const [wasSent, setWasSent] = useState(false)
  const sendMutation = useSendDriverApplication()

  function goToStep(step: number): void {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setCurrentStep(step)
  }

  function savePersonal(personal: DriverPersonalValues): void {
    setApplication({ ...application, personal: personal })
    goToStep(2)
  }

  function saveDriving(driving: DriverDrivingValues): void {
    setApplication({ ...application, driving: driving })
    goToStep(3)
  }

  function saveDocuments(documents: DriverDocumentFiles): void {
    setApplication({ ...application, documents: documents })
    goToStep(4)
  }

  function submitApplication(): void {
    sendMutation.mutate(application, {
      onSuccess: () => {
        setWasSent(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      },
    })
  }

  if (wasSent) {
    return (
      <div className="rounded-3xl border border-white/15 bg-night-raised/80 p-8 text-center backdrop-blur">
        <CheckCircle2 className="mx-auto size-14 text-accent" />
        <h2 className="mt-5 text-2xl font-semibold text-white">Thank you for applying</h2>
        <p className="mt-3 text-white/75">
          We have received your details and documents. Our team will check them and contact you on the phone number you gave us.
        </p>
      </div>
    )
  }

  let serverError = ''
  if (sendMutation.isError) {
    serverError = sendMutation.error.message
  }

  return (
    <>
      <DriverStepsBar currentStep={currentStep} />
      <div className="mt-8">
        {currentStep === 1 && <DriverPersonalDetailsForm defaultValues={application.personal} onNext={savePersonal} />}
        {currentStep === 2 && (
          <DriverDrivingInfoForm defaultValues={application.driving} onBack={() => goToStep(1)} onNext={saveDriving} />
        )}
        {currentStep === 3 && (
          <DriverDocumentsForm defaultFiles={application.documents} onBack={() => goToStep(2)} onNext={saveDocuments} />
        )}
        {currentStep === 4 && (
          <DriverReviewStep
            application={application}
            onBack={() => goToStep(3)}
            onSubmit={submitApplication}
            isSubmitting={sendMutation.isPending}
            errorMessage={serverError}
          />
        )}
      </div>
    </>
  )
}
