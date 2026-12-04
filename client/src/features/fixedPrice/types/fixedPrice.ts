// One vehicle with its full details and its fixed price (e.g. at an airport).
// It comes from the server together with the airport (GET /api/public/airports/:id).
export type FixedPriceVehicle = {
  vehicleId: string
  vehicleName: string
  description: string
  passengerCapacity: number
  luggageCapacity: number
  handLuggageCapacity: number
  // e.g. "/uploads/vehicles/car.jpg" (use getFileUrl)
  imageUrl: string
  // The fixed price of this vehicle
  price: number
}

// Where the fixed price comes from. Add more here when other pages need it (the server needs the same type).
export type FixedPriceSourceType = 'airportRoute' | 'stationRoute' | 'portRoute' | 'cityRoute' | 'event'

// What the customer chose on the airport / station page, kept in the browser until the booking is made
export type FixedPriceDraft = {
  sourceType: FixedPriceSourceType
  // Id of the airport route, station route or port route
  sourceId: string
  // Name of the airport route, station route or port route, shown on the booking page
  sourceName: string
  // The page to go back to when the customer wants to change the vehicle, e.g. "/airports/abc"
  backLink: string
  // The chosen vehicle with its price (the server checks the price again when booking)
  vehicle: FixedPriceVehicle
  // Airport routes only: the airport name. The booking page fixes the pickup to it ("" = pickup is free)
  fixedPickup?: string
  // Airport routes only: the airport's Google Maps address. When set, the pickup can only be
  // chosen inside this area ("" = the pickup is just the fixed airport name)
  pickupArea?: string
  // Airport routes only: the area of the route, e.g. "Central London".
  // The drop-off can only be chosen inside this area ("" = drop-off is free)
  dropoffArea?: string
  // Events: the pickup the customer already typed on the event page, put in the pickup box (the customer can still change it)
  startingPickup?: string
  // City routes and events: the drop-off location of the route. The booking page fixes the drop-off to it
  fixedDropoff?: string
  // City routes and events: every vehicle. The booking page lets the customer pick one of them
  // (`vehicle` above is the one selected at the start)
  vehicleOptions?: FixedPriceVehicle[]
}

export type FixedPricePaymentMethod = 'pay_card' | 'pay_cash'

// What is sent to POST /api/public/fixed-price-bookings. The server works out the price itself.
export type NewFixedPriceBookingRequest = {
  sourceType: FixedPriceSourceType
  sourceId: string
  vehicleId: string
  // "YYYY-MM-DD" and "HH:mm"
  date: string
  pickupTime: string
  pickup: string
  dropoff: string
  passengers: number
  luggage: number
  customer: { name: string; email: string; phone: string; customerId: string }
  paymentMethod: FixedPricePaymentMethod
  notes: string
}
