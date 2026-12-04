import type { LucideIcon } from 'lucide-react'
import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'

// One route of an airport, e.g. "Heathrow to Central London".
// The office adds routes on the admin panel's "Airport Routes" page.
export type PublicAirportRoute = {
  id: string
  name: string
  description: string
  address: string
  // e.g. ["/uploads/airport-routes/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // Only the vehicles that have a price on this route (full details + fixed price)
  vehicles: FixedPriceVehicle[]
}

// An airport the office has saved on the admin panel's "Airports" page,
// from GET /api/public/airports
export type PublicAirport = {
  id: string
  name: string
  // Google Maps address of the airport, e.g. "Heathrow Airport, UK" ("" if the office did not set it)
  address: string
  // e.g. ["/uploads/airports/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // All the routes of this airport
  routes: PublicAirportRoute[]
}

// One airport service point shown under the airport cards, e.g. "Flight tracking"
export type AirportPerk = {
  title: string
  description: string
  icon: LucideIcon
}

// One step of "How it works" on the airport route page, e.g. "Choose your vehicle"
export type AirportRouteStep = {
  title: string
  description: string
  icon: LucideIcon
}

// The part of an airport, station or port that the photo gallery needs
export type GalleryPlace = {
  name: string
  imageUrls: string[]
}
