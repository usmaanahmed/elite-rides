import { z } from 'zod'
import { getTodayDateString } from '../../../shared/utils/getTodayDateString'

export const NAME_MAX_LENGTH = 100
export const PASSWORD_MIN_LENGTH = 8
// Same limits as the server
export const MAX_IMAGE_SIZE_MB = 2
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// The rules for the Add / Edit employee form.
// "Password is required when adding" is checked in the modal, because an empty password is fine when editing.
export const employeeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter the employee name')
    .min(2, 'Name must be at least 2 characters')
    .max(NAME_MAX_LENGTH, `Name must be ${NAME_MAX_LENGTH} characters or fewer`),

  email: z.string().trim().min(1, 'Enter the email').email('Enter a valid email'),

  password: z
    .string()
    .refine((value) => value === '' || value.length >= PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),

  // Optional. The date picker gives "YYYY-MM-DD", so texts can be compared directly.
  dateOfBirth: z
    .string()
    .refine((value) => value === '' || value <= getTodayDateString(), 'Date of birth cannot be in the future'),

  roleId: z.string().min(1, 'Choose a role'),
  departmentId: z.string().min(1, 'Choose a department'),

  image: z
    .instanceof(File)
    .nullable()
    .refine((file) => file === null || ALLOWED_IMAGE_TYPES.includes(file.type), 'Use a JPG, PNG or WEBP image')
    .refine((file) => file === null || file.size <= MAX_IMAGE_SIZE_BYTES, `Image must be ${MAX_IMAGE_SIZE_MB} MB or smaller`),

  removeImage: z.boolean(),
})
