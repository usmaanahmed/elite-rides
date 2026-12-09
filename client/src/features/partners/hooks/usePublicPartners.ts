import { useQuery } from '@tanstack/react-query'
import { getPublicPartners } from '../api/partnersApi'

// Partners change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The partners shown in the "Partner With Us" section of the home page
export function usePublicPartners() {
  return useQuery({
    queryKey: ['public-partners'],
    queryFn: getPublicPartners,
    staleTime: FIVE_MINUTES,
  })
}
