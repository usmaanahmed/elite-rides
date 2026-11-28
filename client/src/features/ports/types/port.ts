import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'

// A port the office has saved on the admin panel's "Ports" page,
// from GET /api/public/ports
export type PublicPort = {
  id: string
  name: string
  description: string
  address: string
  // e.g. ["/uploads/ports/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // Only the vehicles that have a price at this port (full details + fixed price)
  vehicles: FixedPriceVehicle[]
}
