import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteDriver, getDrivers } from '../api/driversApi'

// The name React Query uses to store the drivers in its cache
const DRIVERS_QUERY_KEY = ['drivers']

// Loads the drivers. Gives back the list plus loading / error info.
export function useDrivers() {
  return useQuery({
    queryKey: DRIVERS_QUERY_KEY,
    queryFn: getDrivers,
  })
}

// Deletes a driver, then reloads the list so the row disappears
export function useDeleteDriver() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteDriver,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: DRIVERS_QUERY_KEY }),
  })
}
