import type { StationImage } from '../../stations/types/station'

// The price of one vehicle on a route, as saved on the server
export type StationRoutePrice = {
  vehicleId: string
  price: number
}

// One vehicle row in the route form. The price is kept as text while the admin types ("" = not offered here).
export type StationRoutePriceFormValue = {
  vehicleId: string
  vehicleName: string
  price: string
}

// A route as saved on the server. Every route belongs to one station.
export type StationRoute = {
  id: string
  stationId: string
  name: string
  description: string
  // Address chosen from Google suggestions
  address: string
  prices: StationRoutePrice[]
  images: StationImage[]
}

// One page of a station's routes, as sent by the server
export type StationRoutesPage = {
  items: StationRoute[]
  // How many routes the station has in total
  total: number
  page: number
  limit: number
  totalPages: number
}

// A route ready to be sent to the server
export type NewStationRoute = {
  stationId: string
  name: string
  description: string
  address: string
  // Only the vehicles that have a price
  prices: StationRoutePrice[]
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the route form
export type StationRouteFormValues = {
  stationId: string
  name: string
  description: string
  address: string
  prices: StationRoutePriceFormValue[]
  // Saved images that are kept (the admin can remove some of them)
  existingImages: StationImage[]
  // Newly picked images that are not uploaded yet
  newImages: File[]
}
