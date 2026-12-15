import type { PortImage } from '../../ports/types/port'

// The price of one vehicle on a route, as saved on the server
export type PortRoutePrice = {
  vehicleId: string
  price: number
}

// One vehicle row in the route form. The price is kept as text while the admin types ("" = not offered here).
export type PortRoutePriceFormValue = {
  vehicleId: string
  vehicleName: string
  price: string
}

// A route as saved on the server. Every route belongs to one port.
export type PortRoute = {
  id: string
  portId: string
  name: string
  description: string
  // Address chosen from Google suggestions
  address: string
  prices: PortRoutePrice[]
  images: PortImage[]
}

// One page of a port's routes, as sent by the server
export type PortRoutesPage = {
  items: PortRoute[]
  // How many routes the port has in total
  total: number
  page: number
  limit: number
  totalPages: number
}

// A route ready to be sent to the server
export type NewPortRoute = {
  portId: string
  name: string
  description: string
  address: string
  // Only the vehicles that have a price
  prices: PortRoutePrice[]
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the route form
export type PortRouteFormValues = {
  portId: string
  name: string
  description: string
  address: string
  prices: PortRoutePriceFormValue[]
  // Saved images that are kept (the admin can remove some of them)
  existingImages: PortImage[]
  // Newly picked images that are not uploaded yet
  newImages: File[]
}
