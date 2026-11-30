import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPrivacyPolicy, savePrivacyPolicy } from '../api/privacyPolicyApi'

// The name React Query uses to store the privacyPolicy in its cache
export const PRIVACY_POLICY_QUERY_KEY = ['privacy-policy']

// Loads the Privacy Policy. Gives back the sections plus loading / error info.
export function usePrivacyPolicy() {
  return useQuery({
    queryKey: PRIVACY_POLICY_QUERY_KEY,
    queryFn: getPrivacyPolicy,
  })
}

// Saves the Privacy Policy, then reloads them
export function useSavePrivacyPolicy() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: savePrivacyPolicy,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PRIVACY_POLICY_QUERY_KEY }),
  })
}
