// A driver application sent from the website's "Drive with us" form
export type Driver = {
  id: string
  fullName: string
  phone: string
  email: string
  city: string
  preferredLanguage: string
  // All languages the driver speaks
  languages: string[]
  areaName: string
  postcode: string
  address: string
  // Vehicle type name (from the vehicles saved on the Vehicles page)
  vehicleTypeName: string
  vehicleMakeModel: string
  vehicleColour: string
  vehicleYear: string
  registrationNumber: string
  licenceNumber: string
  // Keys of the uploaded documents, e.g. "licenceFront" (see DRIVER_DOCUMENTS)
  uploadedDocuments: string[]
  // "pending", "approved" or "rejected"
  status: string
  // Date and time the application was sent (ISO text)
  createdAt: string
}
