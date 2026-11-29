import type { PublicTour } from '../../../../features/tours/types/tour'
import { formatMoney } from '../../../utils/formatMoney'

// Price shown for a tour in the menu: "£250.00" for one fixed price, "From £180.00" when each vehicle has its own price
export function getTourPriceText(tour: PublicTour): string {
  if (tour.pricingType === 'fixed') {
    return formatMoney(tour.startingPrice)
  }
  return 'From ' + formatMoney(tour.startingPrice)
}
