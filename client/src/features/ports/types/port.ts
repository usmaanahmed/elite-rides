import type { LucideIcon } from 'lucide-react'
import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'

// One route of a port, e.g. "Southampton to Central London".
// The office adds routes on the admin panel's "Port Routes" page.
export type PublicPortRoute = {
  id: string
  name: string
  description: string
  address: string
  // e.g. ["/uploads/port-routes/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // Only the vehicles that have a price on this route (full details + fixed price)
  vehicles: FixedPriceVehicle[]
}

// A port the office has saved on the admin panel's "Ports" page,
// from GET /api/public/ports
export type PublicPort = {
  id: string
  name: string
  // Google Maps address of the port, e.g. "Southampton Port, UK" ("" if the office did not set it)
  address: string
  // e.g. ["/uploads/ports/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // All the routes of this port
  routes: PublicPortRoute[]
}

// One port service point shown under the port cards, e.g. "Ship tracking"
export type PortPerk = {
  title: string
  description: string
  icon: LucideIcon
}

// The part of a port, station or port that the photo gallery needs
export type GalleryPlace = {
  name: string
  imageUrls: string[]
}
