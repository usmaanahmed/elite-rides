// Values of the supplier registration form
export type SupplierFormValues = {
  companyName: string
  vatNumber: string
  address: string
  postCode: string
  city: string
  country: string
  managementFullName: string
  managementPhone: string
  managementEmail: string
  accountsFullName: string
  accountsPhone: string
  accountsEmail: string
  reservationsEmail: string
  password: string
  emergencyPhone1: string
  emergencyPhone2: string
  whatsAppNumber: string
  currency: string
  distanceUnit: string
  timeZone: string
  // "yes" or "no" (radio buttons give text)
  acceptPaymentToDriver: string
  areasServed: string
  fleetInformation: string
}
