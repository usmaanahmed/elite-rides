import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addStationRoute, deleteStationRoute, editStationRoute, getStationRoutes } from '../api/stationRoutesApi'
import type { NewStationRoute } from '../types/stationRoute'

// The name React Query uses to store the routes in its cache
export const STATION_ROUTES_QUERY_KEY = ['station-routes']

// Loads the routes. Gives back the list plus loading / error info.
export function useStationRoutes() {
  return useQuery({
    queryKey: STATION_ROUTES_QUERY_KEY,
    queryFn: getStationRoutes,
  })
}

// Saves a new route, then reloads the list so the table shows it
export function useAddStationRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addStationRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: STATION_ROUTES_QUERY_KEY }),
  })
}

// Saves changes to a route, then reloads the list
export function useEditStationRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ routeId, route }: { routeId: string; route: NewStationRoute }) => editStationRoute(routeId, route),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: STATION_ROUTES_QUERY_KEY }),
  })
}

// Deletes a route, then reloads the list so the row disappears
export function useDeleteStationRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteStationRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: STATION_ROUTES_QUERY_KEY }),
  })
}
