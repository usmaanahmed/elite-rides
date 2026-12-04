import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'

// An event the office has saved on the admin panel's "Events" page,
// from GET /api/public/events
export type PublicEvent = {
  id: string
  name: string
  // Google Maps address of the event. The customer is driven here (the "Drop off")
  address: string
  description: string
  // e.g. ["/uploads/events/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // Only the vehicles that have a price for this event (full details + fixed price)
  vehicles: FixedPriceVehicle[]
}
