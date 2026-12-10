import type { VehicleQuote } from '../types/publicApi'

// The id of the lowest-priced vehicle in the list ("" when the list is empty)
export function findCheapestVehicleId(vehicleQuotes: VehicleQuote[]): string {
  let cheapestId = ''
  let cheapestPrice = 0

  for (const vehicleQuote of vehicleQuotes) {
    if (cheapestId === '' || vehicleQuote.total < cheapestPrice) {
      cheapestId = vehicleQuote.vehicleId
      cheapestPrice = vehicleQuote.total
    }
  }

  return cheapestId
}
