import type { LucideIcon } from 'lucide-react'
import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'

// One route of a station, e.g. "Euston to Central London".
// The office adds routes on the admin panel's "Station Routes" page.
export type PublicStationRoute = {
  id: string
  name: string
  description: string
  address: string
  // e.g. ["/uploads/station-routes/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // Only the vehicles that have a price on this route (full details + fixed price)
  vehicles: FixedPriceVehicle[]
}

// A station the office has saved on the admin panel's "Stations" page,
// from GET /api/public/stations
export type PublicStation = {
  id: string
  name: string
  // Google Maps address of the station, e.g. "Euston Station, UK" ("" if the office did not set it)
  address: string
  // e.g. ["/uploads/stations/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // All the routes of this station
  routes: PublicStationRoute[]
}

// One station service point shown under the station cards, e.g. "Train tracking"
export type StationPerk = {
  title: string
  description: string
  icon: LucideIcon
}

// The part of a station, station or port that the photo gallery needs
export type GalleryPlace = {
  name: string
  imageUrls: string[]
}
