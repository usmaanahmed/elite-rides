import type { AirportImage } from '../../airports/types/airport'

// The price of one vehicle on a route, as saved on the server
export type AirportRoutePrice = {
  vehicleId: string
  price: number
}

// One vehicle row in the route form. The price is kept as text while the admin types ("" = not offered here).
export type AirportRoutePriceFormValue = {
  vehicleId: string
  vehicleName: string
  price: string
}

// A route as saved on the server. Every route belongs to one airport.
export type AirportRoute = {
  id: string
  airportId: string
  name: string
  description: string
  // Address chosen from Google suggestions
  address: string
  prices: AirportRoutePrice[]
  images: AirportImage[]
}

// One page of an airport's routes, as sent by the server
export type AirportRoutesPage = {
  items: AirportRoute[]
  // How many routes the airport has in total
  total: number
  page: number
  limit: number
  totalPages: number
}

// A route ready to be sent to the server
export type NewAirportRoute = {
  airportId: string
  name: string
  description: string
  address: string
  // Only the vehicles that have a price
  prices: AirportRoutePrice[]
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the route form
export type AirportRouteFormValues = {
  airportId: string
  name: string
  description: string
  address: string
  prices: AirportRoutePriceFormValue[]
  // Saved images that are kept (the admin can remove some of them)
  existingImages: AirportImage[]
  // Newly picked images that are not uploaded yet
  newImages: File[]
}
