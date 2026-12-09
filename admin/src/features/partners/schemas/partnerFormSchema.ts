import { z } from 'zod'

export const NAME_MAX_LENGTH = 100
// Same limits as the server
export const MAX_IMAGE_SIZE_MB = 2
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// The rules for the Add / Edit partner form.
// The logo is checked here only if one was picked; "logo is required when adding" is checked in the modal.
export const partnerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter the partner name')
    .min(2, 'Partner name must be at least 2 characters')
    .max(NAME_MAX_LENGTH, `Partner name must be ${NAME_MAX_LENGTH} characters or fewer`),

  logo: z
    .instanceof(File)
    .nullable()
    .refine((file) => file === null || ALLOWED_IMAGE_TYPES.includes(file.type), 'Use a JPG, PNG or WEBP image')
    .refine((file) => file === null || file.size <= MAX_IMAGE_SIZE_BYTES, `Logo must be ${MAX_IMAGE_SIZE_MB} MB or smaller`),
})
