import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addFixedPrices,
  deleteAllFixedPrices,
  deleteFixedPrice,
  editFixedPrice,
  getFixedPrices,
  importFixedPrices,
} from '../api/fixedPricesApi'
import type { FixedPrice, FixedPriceUpdate } from '../types/fixedPrice'

// The name React Query uses to store the fixed prices list in its cache
export const FIXED_PRICES_QUERY_KEY = ['fixed-prices']

// Loads the fixed prices. Gives back the list plus loading / error info.
export function useFixedPrices() {
  return useQuery({
    queryKey: FIXED_PRICES_QUERY_KEY,
    queryFn: getFixedPrices,
  })
}

// The list is very large, so after a save we change only the affected rows in the cache
// instead of downloading the whole list again (that made saving very slow).

// Saves a new route's prices, then adds the new rows to the cached list
export function useAddFixedPrices() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addFixedPrices,
    onSuccess: (createdRows: FixedPrice[]) => {
      const oldList = queryClient.getQueryData<FixedPrice[]>(FIXED_PRICES_QUERY_KEY)
      if (!oldList) return
      queryClient.setQueryData(FIXED_PRICES_QUERY_KEY, [...oldList, ...createdRows])
    },
  })
}

// Saves changes to a row, then replaces only that row in the cached list
export function useEditFixedPrice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fixedPriceId, update }: { fixedPriceId: string; update: FixedPriceUpdate }) =>
      editFixedPrice(fixedPriceId, update),
    onSuccess: (savedRow: FixedPrice) => {
      const oldList = queryClient.getQueryData<FixedPrice[]>(FIXED_PRICES_QUERY_KEY)
      if (!oldList) return

      const newList: FixedPrice[] = []
      for (const row of oldList) {
        if (row.id === savedRow.id) {
          newList.push(savedRow)
        } else {
          newList.push(row)
        }
      }
      queryClient.setQueryData(FIXED_PRICES_QUERY_KEY, newList)
    },
  })
}

// Deletes a row, then removes only that row from the cached list
export function useDeleteFixedPrice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteFixedPrice,
    onSuccess: (_result, deletedId: string) => {
      const oldList = queryClient.getQueryData<FixedPrice[]>(FIXED_PRICES_QUERY_KEY)
      if (!oldList) return

      const newList: FixedPrice[] = []
      for (const row of oldList) {
        if (row.id !== deletedId) {
          newList.push(row)
        }
      }
      queryClient.setQueryData(FIXED_PRICES_QUERY_KEY, newList)
    },
  })
}

// Deletes every row, then reloads the (now empty) list
export function useDeleteAllFixedPrices() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAllFixedPrices,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FIXED_PRICES_QUERY_KEY }),
  })
}

// Imports a batch of rows, then reloads the list so the new ones show up
export function useImportFixedPrices() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: importFixedPrices,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FIXED_PRICES_QUERY_KEY }),
  })
}
