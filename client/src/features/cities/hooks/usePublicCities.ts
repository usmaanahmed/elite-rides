import { useQuery } from '@tanstack/react-query'
import { getPublicCities } from '../api/citiesApi'

// Cities change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The cities shown in the "City to city" section of the home page
export function usePublicCities() {
  return useQuery({
    queryKey: ['public-cities'],
    queryFn: getPublicCities,
    staleTime: FIVE_MINUTES,
  })
}
