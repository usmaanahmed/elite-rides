import type { JourneyDetails } from '../types/journey'

// The kind of trip in words: "One way", "Return journey" or "By the hour · 4 hours"
export function getTripLabel(journey: JourneyDetails): string {
  if (journey.tripType === 'return') {
    return 'Return journey'
  }
  if (journey.tripType === 'hourly') {
    return `By the hour · ${journey.hourlyDuration} hours`
  }
  return 'One way'
}
