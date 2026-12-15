import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addPortRoute,
  deletePortRoute,
  editPortRoute,
  getPortRoutesPage,
  reorderPortRoutes,
} from '../api/portRoutesApi'
import type { PortRoutesPage, NewPortRoute } from '../types/portRoute'

// The name React Query uses to store the routes in its cache
export const PORT_ROUTES_QUERY_KEY = ['port-routes']

// How many routes each page of a port shows
export const ROUTES_PER_PAGE = 5

// Loads one page of a port's routes. While the next page loads, the old page stays on screen.
export function usePortRoutesPage(portId: string, page: number) {
  return useQuery({
    queryKey: [...PORT_ROUTES_QUERY_KEY, portId, page],
    queryFn: () => getPortRoutesPage(portId, page, ROUTES_PER_PAGE),
    placeholderData: keepPreviousData,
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

// Saves a new order for the routes on one page of a port.
// The page on screen is changed straight away, so the row doesn't jump back while the server saves.
export function useReorderPortRoutes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ portId, routeIds }: { portId: string; routeIds: string[]; page: number }) =>
      reorderPortRoutes(portId, routeIds),
    onMutate: ({ portId, routeIds, page }) => {
      const queryKey = [...PORT_ROUTES_QUERY_KEY, portId, page]
      const oldPage = queryClient.getQueryData<PortRoutesPage>(queryKey)
      if (!oldPage) return

      const newItems = []
      for (const routeId of routeIds) {
        const route = oldPage.items.find((item) => item.id === routeId)
        if (route) {
          newItems.push(route)
        }
      }
      queryClient.setQueryData(queryKey, { ...oldPage, items: newItems })
    },
    // Success or failure, reload from the server so the screen shows what is really saved
    onSettled: () => queryClient.invalidateQueries({ queryKey: PORT_ROUTES_QUERY_KEY }),
  })
}
