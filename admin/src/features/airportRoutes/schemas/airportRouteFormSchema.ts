import { z } from 'zod'
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  MAX_IMAGES,
} from '../../airports/schemas/airportFormSchema'

const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024

export const NAME_MAX_LENGTH = 100
export const DESCRIPTION_MAX_LENGTH = 5000
export const ADDRESS_MAX_LENGTH = 300
export const MAX_PRICE = 100000
// Image limits are the same as the airport images (and the server)
const savedImageSchema = z.object({
  fileName: z.string(),
  url: z.string(),
})

const priceRowSchema = z.object({
  vehicleId: z.string(),
  vehicleName: z.string(),
  price: z.string().trim(),
})

export const airportRouteFormSchema = z
  .object({
    airportId: z.string().min(1, 'Choose an airport'),

    name: z
      .string()
      .trim()
      .min(1, 'Enter the route name')
      .min(2, 'Route name must be at least 2 characters')
      .max(NAME_MAX_LENGTH, `Route name must be ${NAME_MAX_LENGTH} characters or fewer`),

    description: z
      .string()
      .trim()
      .max(DESCRIPTION_MAX_LENGTH, `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`),

    address: z
      .string()
      .trim()
      .min(1, 'Enter the route address')
      .max(ADDRESS_MAX_LENGTH, `Address must be ${ADDRESS_MAX_LENGTH} characters or fewer`),

    prices: z.array(priceRowSchema),

    existingImages: z.array(savedImageSchema),

    newImages: z
      .array(z.instanceof(File))
      .refine((files) => files.every((file) => ALLOWED_IMAGE_TYPES.includes(file.type)), 'Use JPG, PNG or WEBP images only')
      .refine((files) => files.every((file) => file.size <= MAX_IMAGE_SIZE_BYTES), `Each image must be ${MAX_IMAGE_SIZE_MB} MB or smaller`),
  })
  // The saved images and the new images together can't go over the limit
  .refine((values) => values.existingImages.length + values.newImages.length <= MAX_IMAGES, {
    path: ['newImages'],
    message: `You can add up to ${MAX_IMAGES} images`,
  })
  // A price box can stay empty (the vehicle is not offered here), but a filled one must be a real price
  .superRefine((values, context) => {
    values.prices.forEach((row, index) => {
      if (row.price === '') {
        return
      }
      const price = Number(row.price)
      if (Number.isNaN(price) || price <= 0) {
        context.addIssue({ code: 'custom', path: ['prices', index, 'price'], message: 'Enter a price more than 0' })
        return
      }
      if (price > MAX_PRICE) {
        context.addIssue({ code: 'custom', path: ['prices', index, 'price'], message: 'Price is too high' })
      }
    })
  })
