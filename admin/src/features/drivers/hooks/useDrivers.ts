import { useQuery } from '@tanstack/react-query'
import { getDrivers } from '../api/driversApi'

// Loads the drivers. Gives back the list plus loading / error info.
export function useDrivers() {
  return useQuery({
    queryKey: ['drivers'],
    queryFn: getDrivers,
  })
}
