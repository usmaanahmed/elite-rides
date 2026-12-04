import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addCityRoute, deleteCityRoute, editCityRoute, getCityRoutes } from '../api/cityRoutesApi'
import type { NewCityRoute } from '../types/cityRoute'

// The name React Query uses to store the routes in its cache
export const PORT_ROUTES_QUERY_KEY = ['city-routes']

// Loads the routes. Gives back the list plus loading / error info.
export function useCityRoutes() {
  return useQuery({
    queryKey: PORT_ROUTES_QUERY_KEY,
    queryFn: getCityRoutes,
  })
}

// Saves a new route, then reloads the list so the table shows it
export function useAddCityRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addCityRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}

// Saves changes to a route, then reloads the list
export function useEditCityRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ routeId, route }: { routeId: string; route: NewCityRoute }) => editCityRoute(routeId, route),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}

// Deletes a route, then reloads the list so the row disappears
export function useDeleteCityRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteCityRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}
