import { z } from 'zod'

const phoneRule = z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, 'Enter a valid phone number')
// Optional phone: can be left empty
const optionalPhoneRule = z.string().trim().regex(/^(\+?[0-9 ]{8,15})?$/, 'Enter a valid phone number')

// Rules of the supplier form (the server checks the same rules again)
export const supplierSchema = z.object({
  companyName: z.string().trim().min(2, 'Enter the company name'),
  vatNumber: z.string().trim().min(2, 'Enter the VAT number'),
  address: z.string().trim().min(2, 'Enter the address'),
  postCode: z.string().trim().min(2, 'Enter the post code'),
  city: z.string().trim().min(2, 'Enter the city'),
  country: z.string().min(1, 'Select the country'),
  managementFullName: z.string().trim().min(2, 'Enter the full name'),
  managementPhone: phoneRule,
  managementEmail: z.email('Enter a valid email address'),
  accountsFullName: z.string().trim().min(2, 'Enter the full name'),
  accountsPhone: phoneRule,
  accountsEmail: z.email('Enter a valid email address'),
  reservationsEmail: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  emergencyPhone1: phoneRule,
  emergencyPhone2: optionalPhoneRule,
  whatsAppNumber: optionalPhoneRule,
  currency: z.string().min(1, 'Select a currency'),
  distanceUnit: z.string().min(1, 'Select the units of distance'),
  timeZone: z.string().min(1, 'Select a time zone'),
  acceptPaymentToDriver: z.string(),
  areasServed: z.string().trim().min(2, 'Enter the areas you serve'),
  fleetInformation: z.string(),
})
