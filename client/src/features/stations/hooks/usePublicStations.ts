import { useQuery } from '@tanstack/react-query'
import { getPublicStationById, getPublicStations } from '../api/stationsApi'

// Stations change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The train stations shown in the "Stations" section of the home page
export function usePublicStations() {
  return useQuery({
    queryKey: ['public-stations'],
    queryFn: getPublicStations,
    staleTime: FIVE_MINUTES,
  })
}

// One station, for its detail page. A missing station (404) is not retried.
export function usePublicStation(stationId: string) {
  return useQuery({
    queryKey: ['public-station', stationId],
    queryFn: () => getPublicStationById(stationId),
    enabled: stationId !== '',
    staleTime: FIVE_MINUTES,
    retry: false,
  })
}
