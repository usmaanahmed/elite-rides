import { FileText } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../../shared/components/feedback/Alert'
import { Modal } from '../../../shared/components/modals/Modal'
import { openDriverDocument } from '../api/driversApi'
import { DRIVER_DOCUMENTS } from '../constants/driverDocuments'
import type { Driver } from '../types/driver'

type DriverDetailsModalProps = {
  // The driver to show. null = the modal is closed.
  driver: Driver | null
  onClose: () => void
}

type DetailRowProps = {
  label: string
  value: string
}

// One "label: value" line
function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-2 sm:flex-row sm:gap-4">
      <dt className="text-sm text-muted sm:w-44 sm:shrink-0">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value || '–'}</dd>
    </div>
  )
}

// All details of one driver, with buttons to open each uploaded document
export function DriverDetailsModal({ driver, onClose }: DriverDetailsModalProps) {
  const [errorMessage, setErrorMessage] = useState('')

  async function handleOpenDocument(documentKey: string): Promise<void> {
    if (!driver) {
      return
    }
    setErrorMessage('')
    try {
      await openDriverDocument(driver.id, documentKey)
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message)
      }
    }
  }

  function handleClose(): void {
    setErrorMessage('')
    onClose()
  }

  return (
    <Modal isOpen={driver !== null} onClose={handleClose} title={driver ? driver.fullName : 'Driver'} description="Driver application">
      {driver && (
        <div className="space-y-6">
          <dl>
            <DetailRow label="Phone" value={driver.phone} />
            <DetailRow label="Email" value={driver.email} />
            <DetailRow label="City" value={driver.city} />
            <DetailRow label="Area" value={driver.areaName} />
            <DetailRow label="Postcode" value={driver.postcode} />
            <DetailRow label="Address" value={driver.address} />
            <DetailRow label="Preferred language" value={driver.preferredLanguage} />
            <DetailRow label="Languages spoken" value={driver.languages.join(', ')} />
            <DetailRow label="Vehicle type" value={driver.vehicleTypeName} />
            <DetailRow label="Make & model" value={driver.vehicleMakeModel} />
            <DetailRow label="Colour" value={driver.vehicleColour} />
            <DetailRow label="Year" value={driver.vehicleYear} />
            <DetailRow label="Registration number" value={driver.registrationNumber} />
            <DetailRow label="Driving licence number" value={driver.licenceNumber} />
          </dl>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-ink">Documents</h3>
            {errorMessage && <Alert variant="error" title={errorMessage} className="mb-3" />}
            <ul className="space-y-2">
              {DRIVER_DOCUMENTS.map((document) => {
                const isUploaded = driver.uploadedDocuments.includes(document.key)
                return (
                  <li key={document.key} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink">{document.label}</span>
                    {isUploaded ? (
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(document.key)}
                        className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-medium text-accent-ink hover:bg-surface-muted"
                      >
                        <FileText className="size-4" />
                        View
                      </button>
                    ) : (
                      <span className="text-muted">Not uploaded</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  )
}
