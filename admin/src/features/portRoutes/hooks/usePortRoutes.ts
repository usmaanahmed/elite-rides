import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addPortRoute, deletePortRoute, editPortRoute, getPortRoutes } from '../api/portRoutesApi'
import type { NewPortRoute } from '../types/portRoute'

// The name React Query uses to store the routes in its cache
export const PORT_ROUTES_QUERY_KEY = ['port-routes']

// Loads the routes. Gives back the list plus loading / error info.
export function usePortRoutes() {
  return useQuery({
    queryKey: PORT_ROUTES_QUERY_KEY,
    queryFn: getPortRoutes,
  })
}

// Saves a new route, then reloads the list so the table shows it
export function useAddPortRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addPortRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}

// Saves changes to a route, then reloads the list
export function useEditPortRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ routeId, route }: { routeId: string; route: NewPortRoute }) => editPortRoute(routeId, route),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}

// Deletes a route, then reloads the list so the row disappears
export function useDeletePortRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePortRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}
