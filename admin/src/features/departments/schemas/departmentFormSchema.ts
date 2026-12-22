import { z } from 'zod'

export const NAME_MAX_LENGTH = 50
export const DESCRIPTION_MAX_LENGTH = 200

// The rules for the Add / Edit department form (same limits as the server)
export const departmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter the department name')
    .min(2, 'Department name must be at least 2 characters')
    .max(NAME_MAX_LENGTH, `Department name must be ${NAME_MAX_LENGTH} characters or fewer`),
  description: z.string().trim().max(DESCRIPTION_MAX_LENGTH, `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`),
})
