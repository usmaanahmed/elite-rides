import { z } from 'zod'

export const NAME_MAX_LENGTH = 100
export const ADDRESS_MAX_LENGTH = 300
export const MAX_PRICE = 100000

const priceRowSchema = z.object({
  vehicleId: z.string(),
  vehicleName: z.string(),
  price: z.string().trim(),
})

export const cityRouteFormSchema = z
  .object({
    cityId: z.string().min(1, 'Choose a city'),

    name: z
      .string()
      .trim()
      .min(1, 'Enter the route name')
      .min(2, 'Route name must be at least 2 characters')
      .max(NAME_MAX_LENGTH, `Route name must be ${NAME_MAX_LENGTH} characters or fewer`),

    address: z
      .string()
      .trim()
      .min(1, 'Choose the drop-off location')
      .max(ADDRESS_MAX_LENGTH, `Address must be ${ADDRESS_MAX_LENGTH} characters or fewer`),

    prices: z.array(priceRowSchema),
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
