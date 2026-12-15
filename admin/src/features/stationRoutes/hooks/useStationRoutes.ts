import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addStationRoute,
  deleteStationRoute,
  editStationRoute,
  getStationRoutesPage,
  reorderStationRoutes,
} from '../api/stationRoutesApi'
import type { StationRoutesPage, NewStationRoute } from '../types/stationRoute'

// The name React Query uses to store the routes in its cache
export const STATION_ROUTES_QUERY_KEY = ['station-routes']

// How many routes each page of a station shows
export const ROUTES_PER_PAGE = 5

// Loads one page of a station's routes. While the next page loads, the old page stays on screen.
export function useStationRoutesPage(stationId: string, page: number) {
  return useQuery({
    queryKey: [...STATION_ROUTES_QUERY_KEY, stationId, page],
    queryFn: () => getStationRoutesPage(stationId, page, ROUTES_PER_PAGE),
    placeholderData: keepPreviousData,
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

// Saves a new order for the routes on one page of a station.
// The page on screen is changed straight away, so the row doesn't jump back while the server saves.
export function useReorderStationRoutes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ stationId, routeIds }: { stationId: string; routeIds: string[]; page: number }) =>
      reorderStationRoutes(stationId, routeIds),
    onMutate: ({ stationId, routeIds, page }) => {
      const queryKey = [...STATION_ROUTES_QUERY_KEY, stationId, page]
      const oldPage = queryClient.getQueryData<StationRoutesPage>(queryKey)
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: STATION_ROUTES_QUERY_KEY }),
  })
}
