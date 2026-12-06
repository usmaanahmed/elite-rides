import { z } from 'zod'

// Rules for step 2 (the server checks the same rules again)
export const driverDrivingSchema = z.object({
  vehicleType: z.string().min(1, 'Select your vehicle type'),
  vehicleMakeModel: z.string().trim().min(2, 'Enter your vehicle make and model'),
  vehicleColour: z.string().trim().min(2, 'Enter your vehicle colour'),
  vehicleYear: z.string().trim().regex(/^(19|20)[0-9]{2}$/, 'Enter a valid year, e.g. 2020'),
  registrationNumber: z.string().trim().min(2, 'Enter your registration number'),
  licenceNumber: z.string().trim().min(5, 'Enter your driving licence number'),
})
