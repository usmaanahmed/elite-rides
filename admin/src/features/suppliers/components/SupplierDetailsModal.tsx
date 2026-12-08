import type { ReactNode } from 'react'
import { Modal } from '../../../shared/components/modals/Modal'
import type { Supplier } from '../types/supplier'

type SupplierDetailsModalProps = {
  // The supplier to show. null = the modal is closed.
  supplier: Supplier | null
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
      <dt className="text-sm text-muted sm:w-52 sm:shrink-0">{label}</dt>
      <dd className="whitespace-pre-line text-sm font-medium text-ink">{value || '–'}</dd>
    </div>
  )
}

type DetailSectionProps = {
  title: string
  children: ReactNode
}

// A titled group of detail rows
function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-ink">{title}</h3>
      <dl>{children}</dl>
    </div>
  )
}

// All details of one supplier registration
export function SupplierDetailsModal({ supplier, onClose }: SupplierDetailsModalProps) {
  let paymentToDriver = 'No'
  if (supplier && supplier.acceptPaymentToDriver) {
    paymentToDriver = 'Yes'
  }

  return (
    <Modal isOpen={supplier !== null} onClose={onClose} title={supplier ? supplier.companyName : 'Supplier'} description="Supplier registration">
      {supplier && (
        <div className="space-y-6">
          <DetailSection title="Company">
            <DetailRow label="Company name" value={supplier.companyName} />
            <DetailRow label="VAT number" value={supplier.vatNumber} />
            <DetailRow label="Address" value={supplier.address} />
            <DetailRow label="Post code" value={supplier.postCode} />
            <DetailRow label="City" value={supplier.city} />
            <DetailRow label="Country" value={supplier.country} />
          </DetailSection>

          <DetailSection title="Management">
            <DetailRow label="Full name" value={supplier.managementFullName} />
            <DetailRow label="Phone number" value={supplier.managementPhone} />
            <DetailRow label="Email" value={supplier.managementEmail} />
          </DetailSection>

          <DetailSection title="Accounts / Finance">
            <DetailRow label="Full name" value={supplier.accountsFullName} />
            <DetailRow label="Phone number" value={supplier.accountsPhone} />
            <DetailRow label="Email" value={supplier.accountsEmail} />
          </DetailSection>

          <DetailSection title="Account & contact">
            <DetailRow label="Reservations email (username)" value={supplier.reservationsEmail} />
            <DetailRow label="Emergency phone 1" value={supplier.emergencyPhone1} />
            <DetailRow label="Emergency phone 2" value={supplier.emergencyPhone2} />
            <DetailRow label="WhatsApp number" value={supplier.whatsAppNumber} />
          </DetailSection>

          <DetailSection title="Settings">
            <DetailRow label="Currency" value={supplier.currency} />
            <DetailRow label="Units of distance" value={supplier.distanceUnit} />
            <DetailRow label="Time zone" value={supplier.timeZone} />
            <DetailRow label="Accepts payment to driver" value={paymentToDriver} />
          </DetailSection>

          <DetailSection title="Service">
            <DetailRow label="Areas served" value={supplier.areasServed} />
            <DetailRow label="Fleet information" value={supplier.fleetInformation} />
          </DetailSection>
        </div>
      )}
    </Modal>
  )
}
