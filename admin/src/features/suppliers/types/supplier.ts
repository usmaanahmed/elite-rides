// A supplier registration sent from the website's "Register as a supplier" form
export type Supplier = {
  id: string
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
  // Also the supplier's login username
  reservationsEmail: string
  emergencyPhone1: string
  emergencyPhone2: string
  whatsAppNumber: string
  currency: string
  distanceUnit: string
  timeZone: string
  acceptPaymentToDriver: boolean
  areasServed: string
  fleetInformation: string
  // "pending", "approved", "rejected" or "blocked"
  status: string
  // Date and time the registration was sent (ISO text)
  createdAt: string
}
