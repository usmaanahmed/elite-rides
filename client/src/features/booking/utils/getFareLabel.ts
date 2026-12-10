import type { JourneyDetails } from '../types/journey'

// The small label above each vehicle's price, so the customer knows what the price covers
export function getFareLabel(journey: JourneyDetails): string {
  if (journey.tripType === 'return') {
    return 'Return fare · both ways'
  }
  if (journey.tripType === 'hourly') {
    return `${journey.hourlyDuration}-hour hire`
  }
  return 'One-way fare'
}
