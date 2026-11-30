import { useQuery } from '@tanstack/react-query'
import { getPublicTerms } from '../api/termsApi'

// Terms change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The sections shown on the Terms & Conditions page
export function usePublicTerms() {
  return useQuery({
    queryKey: ['public-terms'],
    queryFn: getPublicTerms,
    staleTime: FIVE_MINUTES,
  })
}
