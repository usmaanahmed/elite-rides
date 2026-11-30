import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getTerms, saveTerms } from '../api/termsApi'

// The name React Query uses to store the terms in its cache
export const TERMS_QUERY_KEY = ['terms']

// Loads the Terms & Conditions. Gives back the sections plus loading / error info.
export function useTerms() {
  return useQuery({
    queryKey: TERMS_QUERY_KEY,
    queryFn: getTerms,
  })
}

// Saves the Terms & Conditions, then reloads them
export function useSaveTerms() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveTerms,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TERMS_QUERY_KEY }),
  })
}
