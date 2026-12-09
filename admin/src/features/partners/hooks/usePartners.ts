import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addPartner, deletePartner, editPartner, getPartners } from '../api/partnersApi'
import type { NewPartner } from '../types/partner'

// The name React Query uses to store the partners in its cache
export const PARTNERS_QUERY_KEY = ['partners']

// Loads the partners. Gives back the list plus loading / error info.
export function usePartners() {
  return useQuery({
    queryKey: PARTNERS_QUERY_KEY,
    queryFn: getPartners,
  })
}

// Saves a new partner, then reloads the list so the table shows it
export function useAddPartner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addPartner,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PARTNERS_QUERY_KEY }),
  })
}

// Saves changes to a partner, then reloads the list
export function useEditPartner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ partnerId, partner }: { partnerId: string; partner: NewPartner }) => editPartner(partnerId, partner),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PARTNERS_QUERY_KEY }),
  })
}

// Deletes a partner, then reloads the list so the row disappears
export function useDeletePartner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePartner,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PARTNERS_QUERY_KEY }),
  })
}
