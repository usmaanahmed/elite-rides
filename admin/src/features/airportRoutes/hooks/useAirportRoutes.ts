import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addAirportRoute, deleteAirportRoute, editAirportRoute, getAirportRoutes } from '../api/airportRoutesApi'
import type { NewAirportRoute } from '../types/airportRoute'

// The name React Query uses to store the routes in its cache
export const AIRPORT_ROUTES_QUERY_KEY = ['airport-routes']

// Loads the routes. Gives back the list plus loading / error info.
export function useAirportRoutes() {
  return useQuery({
    queryKey: AIRPORT_ROUTES_QUERY_KEY,
    queryFn: getAirportRoutes,
  })
}

// Saves a new route, then reloads the list so the table shows it
export function useAddAirportRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addAirportRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: AIRPORT_ROUTES_QUERY_KEY }),
  })
}

// Saves changes to a route, then reloads the list
export function useEditAirportRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ routeId, route }: { routeId: string; route: NewAirportRoute }) => editAirportRoute(routeId, route),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: AIRPORT_ROUTES_QUERY_KEY }),
  })
}

// Deletes a route, then reloads the list so the row disappears
export function useDeleteAirportRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAirportRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: AIRPORT_ROUTES_QUERY_KEY }),
  })
}
