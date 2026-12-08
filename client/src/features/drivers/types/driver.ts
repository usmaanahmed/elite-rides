// Step 1 values: personal details
export type DriverPersonalValues = {
  fullName: string
  phone: string
  pin: string
  confirmPin: string
  email: string
  city: string
  preferredLanguage: string
  languages: string[]
  // Airports the driver can drive from, e.g. ["Heathrow Airport"]
  airports: string[]
}

// Step 2 values: driving information
export type DriverDrivingValues = {
  // Name of the vehicle type, e.g. "Saloon" or "MPV 6 Seater"
  vehicleType: string
  vehicleMakeModel: string
  vehicleColour: string
  vehicleYear: string
  registrationNumber: string
}

// The 7 documents. A key is the form field name the server expects.
export type DriverDocumentKey =
  | 'licenceFront'
  | 'licenceBack'
  | 'v5cLogbook'
  | 'motCertificate'
  | 'driverPcoLicence'
  | 'vehiclePcoLicence'
  | 'pcoDriverBadge'

// The file chosen for each document (null = nothing chosen yet)
export type DriverDocumentFiles = Record<DriverDocumentKey, File | null>

// Everything the driver filled in over the 4 steps
export type DriverApplication = {
  personal: DriverPersonalValues
  driving: DriverDrivingValues
  documents: DriverDocumentFiles
}
