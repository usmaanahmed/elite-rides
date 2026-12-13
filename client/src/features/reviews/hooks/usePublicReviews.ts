import { useQuery } from '@tanstack/react-query'
import { getPublicReviews } from '../api/reviewsApi'

// Reviews change rarely, so React Query keeps them for 30 minutes before asking again
const THIRTY_MINUTES = 30 * 60 * 1000

// The reviews shown in the "Reviews" section of the home page
export function usePublicReviews() {
  return useQuery({
    queryKey: ['public-reviews'],
    queryFn: getPublicReviews,
    staleTime: THIRTY_MINUTES,
  })
}
