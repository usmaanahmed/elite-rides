import type { CityImage } from '../../cities/types/city'

// The price of one vehicle on a route, as saved on the server
export type CityRoutePrice = {
  vehicleId: string
  price: number
}

// One vehicle row in the route form. The price is kept as text while the admin types ("" = not offered here).
export type CityRoutePriceFormValue = {
  vehicleId: string
  vehicleName: string
  price: string
}

// A route as saved on the server. Every route belongs to one city.
export type CityRoute = {
  id: string
  cityId: string
  name: string
  // Drop-off location chosen from Google suggestions
  address: string
  prices: CityRoutePrice[]
  images: CityImage[]
}

// One page of a city's routes, as sent by the server
export type CityRoutesPage = {
  items: CityRoute[]
  // How many routes the city has in total
  total: number
  page: number
  limit: number
  totalPages: number
}

// A route ready to be sent to the server
export type NewCityRoute = {
  cityId: string
  name: string
  address: string
  // Only the vehicles that have a price
  prices: CityRoutePrice[]
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the route form
export type CityRouteFormValues = {
  cityId: string
  name: string
  address: string
  prices: CityRoutePriceFormValue[]
  // Saved images that are kept (the admin can remove some of them)
  existingImages: CityImage[]
  // Newly picked images that are not uploaded yet
  newImages: File[]
}
