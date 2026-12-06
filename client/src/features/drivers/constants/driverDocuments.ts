import type { DriverDocumentKey } from '../types/driver'

// One document the driver has to upload
export type DriverDocumentItem = {
  key: DriverDocumentKey
  label: string
}

// A heading with its documents, in the order they are shown
export type DriverDocumentGroup = {
  title: string
  items: DriverDocumentItem[]
}

export const DRIVER_DOCUMENT_GROUPS: DriverDocumentGroup[] = [
  {
    title: '1. Driving Licence',
    items: [
      { key: 'licenceFront', label: 'UK Driving Licence – Front Side' },
      { key: 'licenceBack', label: 'UK Driving Licence – Back Side' },
    ],
  },
  {
    title: '2. Vehicle Documents',
    items: [
      { key: 'v5cLogbook', label: 'V5C Logbook – Second Page' },
      { key: 'motCertificate', label: 'MOT Certificate' },
    ],
  },
  {
    title: '3. PCO / TfL Documents',
    items: [
      { key: 'driverPcoLicence', label: 'Driver PCO Licence' },
      { key: 'vehiclePcoLicence', label: 'Vehicle PCO Licence' },
      { key: 'pcoDriverBadge', label: 'PCO Driver Badge' },
    ],
  },
]

// A file can be at most this big (same limit as the server)
export const MAX_DOCUMENT_SIZE_MB = 5

// File types the server accepts
export const ALLOWED_DOCUMENT_TYPES: string[] = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
