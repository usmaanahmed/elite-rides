import { z } from 'zod'
import { UK_CITIES } from '../constants/ukCities'

// Rules for step 1 (the server checks the same rules again)
export const driverPersonalSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, 'Enter a valid phone number'),
  email: z.email('Enter a valid email address'),
  city: z.string().refine((city) => UK_CITIES.includes(city), 'Select your city from the list'),
  preferredLanguage: z.string().min(1, 'Select your preferred language'),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  airports: z.array(z.string()).min(1, 'Select at least one airport'),
})
