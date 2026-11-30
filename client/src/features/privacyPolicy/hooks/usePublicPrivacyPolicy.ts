import { useQuery } from '@tanstack/react-query'
import { getPublicPrivacyPolicy } from '../api/privacyPolicyApi'

// The text changes rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The sections shown on the Privacy Policy page
export function usePublicPrivacyPolicy() {
  return useQuery({
    queryKey: ['public-privacy-policy'],
    queryFn: getPublicPrivacyPolicy,
    staleTime: FIVE_MINUTES,
  })
}
