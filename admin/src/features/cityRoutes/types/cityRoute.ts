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
}

// A route ready to be sent to the server
export type NewCityRoute = {
  cityId: string
  name: string
  address: string
  // Only the vehicles that have a price
  prices: CityRoutePrice[]
}

// The values exactly as they sit in the route form
export type CityRouteFormValues = {
  cityId: string
  name: string
  address: string
  prices: CityRoutePriceFormValue[]
}

// The values in the filter bar above the table
export type CityRouteFilterValues = {
  // "" means all cities
  cityId: string
  name: string
  address: string
}
