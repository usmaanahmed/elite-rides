import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addAirportRoute,
  deleteAirportRoute,
  editAirportRoute,
  getAirportRoutesPage,
  reorderAirportRoutes,
} from '../api/airportRoutesApi'
import type { AirportRoutesPage, NewAirportRoute } from '../types/airportRoute'

// The name React Query uses to store the routes in its cache
export const AIRPORT_ROUTES_QUERY_KEY = ['airport-routes']

// How many routes each page of an airport shows
export const ROUTES_PER_PAGE = 5

// Loads one page of an airport's routes. While the next page loads, the old page stays on screen.
export function useAirportRoutesPage(airportId: string, page: number) {
  return useQuery({
    queryKey: [...AIRPORT_ROUTES_QUERY_KEY, airportId, page],
    queryFn: () => getAirportRoutesPage(airportId, page, ROUTES_PER_PAGE),
    placeholderData: keepPreviousData,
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

// Saves a new order for the routes on one page of an airport.
// The page on screen is changed straight away, so the row doesn't jump back while the server saves.
export function useReorderAirportRoutes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ airportId, routeIds }: { airportId: string; routeIds: string[]; page: number }) =>
      reorderAirportRoutes(airportId, routeIds),
    onMutate: ({ airportId, routeIds, page }) => {
      const queryKey = [...AIRPORT_ROUTES_QUERY_KEY, airportId, page]
      const oldPage = queryClient.getQueryData<AirportRoutesPage>(queryKey)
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: AIRPORT_ROUTES_QUERY_KEY }),
  })
}
