import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addFixedPrices,
  deleteAllFixedPrices,
  deleteFixedPrice,
  editFixedPrice,
  getFixedPrices,
  importFixedPrices,
} from '../api/fixedPricesApi'
import type { FixedPriceUpdate } from '../types/fixedPrice'

// The name React Query uses to store fixed prices in its cache.
// Every page / search is stored under this name plus its own page, size and search text.
export const FIXED_PRICES_QUERY_KEY = ['fixed-prices']

// Loads one page of fixed prices. Gives back the page plus loading / error info.
export function useFixedPrices(page: number, pageSize: number, search: string) {
  return useQuery({
    queryKey: [...FIXED_PRICES_QUERY_KEY, page, pageSize, search],
    queryFn: () => getFixedPrices(page, pageSize, search),
    // Keep showing the old page while the next one loads, so the table doesn't flash
    placeholderData: keepPreviousData,
  })
}

// After any change we reload the page being viewed (only one small page, so this is fast)
function useReloadFixedPrices() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: FIXED_PRICES_QUERY_KEY })
}

// Saves a new route's prices, then reloads the list
export function useAddFixedPrices() {
  const reloadFixedPrices = useReloadFixedPrices()
  return useMutation({ mutationFn: addFixedPrices, onSuccess: reloadFixedPrices })
}

// Saves changes to a row, then reloads the list
export function useEditFixedPrice() {
  const reloadFixedPrices = useReloadFixedPrices()

  return useMutation({
    mutationFn: ({ fixedPriceId, update }: { fixedPriceId: string; update: FixedPriceUpdate }) =>
      editFixedPrice(fixedPriceId, update),
    onSuccess: reloadFixedPrices,
  })
}

// Deletes a row, then reloads the list
export function useDeleteFixedPrice() {
  const reloadFixedPrices = useReloadFixedPrices()
  return useMutation({ mutationFn: deleteFixedPrice, onSuccess: reloadFixedPrices })
}

// Deletes every row, then reloads the (now empty) list
export function useDeleteAllFixedPrices() {
  const reloadFixedPrices = useReloadFixedPrices()
  return useMutation({ mutationFn: deleteAllFixedPrices, onSuccess: reloadFixedPrices })
}

// Imports a batch of rows, then reloads the list so the new ones show up
export function useImportFixedPrices() {
  const reloadFixedPrices = useReloadFixedPrices()
  return useMutation({ mutationFn: importFixedPrices, onSuccess: reloadFixedPrices })
}
