import { z } from 'zod'
import { UK_CITIES } from '../constants/ukCities'

// Rules for step 1 (the server checks the same rules again)
export const driverPersonalSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name'),
    phone: z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, 'Enter a valid phone number'),
    pin: z.string().regex(/^[0-9]{6}$/, 'PIN must be exactly 6 digits'),
    confirmPin: z.string().min(1, 'Confirm your PIN'),
    email: z.union([z.literal(''), z.email('Enter a valid email address')]),
    city: z.string().refine((city) => UK_CITIES.includes(city), 'Select your city from the list'),
    preferredLanguage: z.string().min(1, 'Select your preferred language'),
    languages: z.array(z.string()).min(1, 'Select at least one language'),
    areaName: z.string().trim().min(2, 'Enter your area name'),
    postcode: z.string().trim().min(3, 'Enter your postcode'),
    address: z.string().trim().min(5, 'Enter your address'),
  })
  .refine((values) => values.pin === values.confirmPin, {
    message: 'PINs do not match',
    path: ['confirmPin'],
  })
