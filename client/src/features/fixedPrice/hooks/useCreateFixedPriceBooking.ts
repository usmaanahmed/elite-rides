import { useMutation } from '@tanstack/react-query'
import { createFixedPriceBooking } from '../api/fixedPriceApi'

// Creates the fixed price booking
export function useCreateFixedPriceBooking() {
  return useMutation({
    mutationFn: createFixedPriceBooking,
  })
}
