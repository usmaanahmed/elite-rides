import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addAirportRoute,
  deleteAirportRoute,
  editAirportRoute,
  getAirportRoutes,
  reorderAirportRoutes,
} from '../api/airportRoutesApi'
import type { AirportRoute, NewAirportRoute } from '../types/airportRoute'
import { sortRoutesOfAirport } from '../utils/sortRoutesOfAirport'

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

// Saves a new order for one airport's routes.
// The list on screen is changed straight away, so the row doesn't jump back while the server saves.
export function useReorderAirportRoutes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ airportId, routeIds }: { airportId: string; routeIds: string[] }) =>
      reorderAirportRoutes(airportId, routeIds),
    onMutate: ({ airportId, routeIds }) => {
      const oldRoutes = queryClient.getQueryData<AirportRoute[]>(AIRPORT_ROUTES_QUERY_KEY)
      if (oldRoutes) {
        queryClient.setQueryData(AIRPORT_ROUTES_QUERY_KEY, sortRoutesOfAirport(oldRoutes, airportId, routeIds))
      }
    },
    // Success or failure, reload from the server so the screen shows what is really saved
    onSettled: () => queryClient.invalidateQueries({ queryKey: AIRPORT_ROUTES_QUERY_KEY }),
  })
}
