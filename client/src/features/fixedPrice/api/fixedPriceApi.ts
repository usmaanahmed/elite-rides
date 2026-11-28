import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { CreateBookingResult } from '../../booking/types/publicApi'
import type { NewFixedPriceBookingRequest } from '../types/fixedPrice'

// Creates the fixed price booking. The server works out the price itself, so no price is sent.
export async function createFixedPriceBooking(request: NewFixedPriceBookingRequest): Promise<CreateBookingResult> {
  const response = await fetch(`${API_URL}/public/fixed-price-bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  return (await readJsonResponse(response)) as CreateBookingResult
}
