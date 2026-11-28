import { z } from 'zod'
import { isDateBeforeToday } from '../../booking/utils/isDateBeforeToday'
import { isTimeInPast } from '../../booking/utils/isTimeInPast'

// Rules for the whole fixed price booking form: pickup, drop-off, date, time and the passenger details.
// Dropdown values are kept as text, the way <select> gives them.
export const fixedPriceBookingSchema = z
  .object({
    pickup: z.string().trim().min(1, 'Enter the pickup address').min(3, 'Pickup address is too short').max(300),
    dropoff: z.string().trim().min(1, 'Enter the drop-off address').min(3, 'Drop-off address is too short').max(300),
    date: z.string().min(1, 'Choose the date'),
    pickupHour: z.string(),
    pickupMinute: z.string(),
    // Checks run in order and only the first failing message is shown
    name: z.string().trim().min(1, 'Enter the passenger name').min(2, 'Name is too short').max(100),
    email: z.string().trim().min(1, 'Enter your email address').email('Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .min(1, 'Enter a phone number')
      .regex(/^[0-9+()\-\s]{6,30}$/, 'Enter a valid phone number'),
    passengers: z.string(),
    luggage: z.string(),
    notes: z.string().trim().max(1000, 'Notes must be 1000 characters or fewer'),
    paymentMethod: z.enum(['pay_card', 'pay_cash'], 'Choose how you want to pay'),
  })
  // The trip can't be on a date that has already gone
  .refine((values) => !isDateBeforeToday(values.date), {
    message: 'Choose today or a later date',
    path: ['date'],
  })
  // If the trip is today, the pickup time must still be ahead of us
  .refine(
    (values) => {
      // A past date is already reported by the check above
      if (isDateBeforeToday(values.date)) {
        return true
      }
      return !isTimeInPast(values.date, values.pickupHour, values.pickupMinute)
    },
    { message: 'This time has already passed', path: ['pickupHour'] },
  )

export type FixedPriceBookingValues = z.infer<typeof fixedPriceBookingSchema>
