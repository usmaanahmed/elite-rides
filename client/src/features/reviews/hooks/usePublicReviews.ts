import { useQuery } from '@tanstack/react-query'
import { getPublicReviews } from '../api/reviewsApi'
import type { ReviewPlatform } from '../types/review'

// Reviews change rarely, so React Query keeps them for 30 minutes before asking again
const THIRTY_MINUTES = 30 * 60 * 1000

// The reviews of one platform, shown in a "Reviews" section of the home page
export function usePublicReviews(platform: ReviewPlatform) {
  return useQuery({
    queryKey: ['public-reviews', platform],
    queryFn: () => getPublicReviews(platform),
    staleTime: THIRTY_MINUTES,
  })
}
