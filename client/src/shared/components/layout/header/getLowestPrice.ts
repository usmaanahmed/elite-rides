import type { FixedPriceVehicle } from '../../../../features/fixedPrice/types/fixedPrice'
import { formatMoney } from '../../../utils/formatMoney'

// "From £59.00" = the cheapest vehicle price of an airport, station or port.
// '' when no vehicle has a price there yet.
export function getLowestPriceText(vehicles: FixedPriceVehicle[]): string {
  if (vehicles.length === 0) {
    return ''
  }

  let lowestPrice = vehicles[0].price
  for (const vehicle of vehicles) {
    if (vehicle.price < lowestPrice) {
      lowestPrice = vehicle.price
    }
  }
  return 'From ' + formatMoney(lowestPrice)
}
