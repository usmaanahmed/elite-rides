import { z } from 'zod'

export const NAME_MAX_LENGTH = 50
export const DESCRIPTION_MAX_LENGTH = 200

// The rules for the Add / Edit role form (same limits as the server)
export const roleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter the role name')
    .min(2, 'Role name must be at least 2 characters')
    .max(NAME_MAX_LENGTH, `Role name must be ${NAME_MAX_LENGTH} characters or fewer`),
  description: z.string().trim().max(DESCRIPTION_MAX_LENGTH, `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`),
  permissions: z.array(z.string()).min(1, 'Choose at least one permission'),
})
