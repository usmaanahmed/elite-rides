import type { FixedPriceVehicle } from '../../fixedPrice/types/fixedPrice'

// One route of a city, e.g. "Manchester to London".
// The office adds routes on the admin panel's "City Routes" page.
export type PublicCityRoute = {
  id: string
  name: string
  // Drop-off location of the route (Google Maps address)
  address: string
  // Photos of the route (use getFileUrl). Shown as the card cover when there are any.
  imageUrls?: string[]
  // Only the vehicles that have a price on this route (full details + fixed price)
  vehicles: FixedPriceVehicle[]
}

// A city the office has saved on the admin panel's "Cities" page,
// from GET /api/public/cities
export type PublicCity = {
  id: string
  name: string
  // Location of the city (Google Maps address). Every route of the city starts here.
  address: string
  description: string
  // e.g. ["/uploads/cities/1700000000-123.jpg"] (use getFileUrl). Can be empty.
  imageUrls: string[]
  // All the routes of this city
  routes: PublicCityRoute[]
}
