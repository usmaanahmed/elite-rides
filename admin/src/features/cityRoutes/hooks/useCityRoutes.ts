import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addCityRoute,
  deleteCityRoute,
  editCityRoute,
  getCityRoutesPage,
  reorderCityRoutes,
} from '../api/cityRoutesApi'
import type { CityRoutesPage, NewCityRoute } from '../types/cityRoute'

// The name React Query uses to store the routes in its cache
export const CITY_ROUTES_QUERY_KEY = ['city-routes']

// How many routes each page of a city shows
export const ROUTES_PER_PAGE = 5

// Loads one page of a city's routes. While the next page loads, the old page stays on screen.
export function useCityRoutesPage(cityId: string, page: number) {
  return useQuery({
    queryKey: [...CITY_ROUTES_QUERY_KEY, cityId, page],
    queryFn: () => getCityRoutesPage(cityId, page, ROUTES_PER_PAGE),
    placeholderData: keepPreviousData,
  })
}

// Saves a new route, then reloads the list so the table shows it
export function useAddCityRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addCityRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CITY_ROUTES_QUERY_KEY }),
  })
}

// Saves changes to a route, then reloads the list
export function useEditCityRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ routeId, route }: { routeId: string; route: NewCityRoute }) => editCityRoute(routeId, route),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CITY_ROUTES_QUERY_KEY }),
  })
}

// Deletes a route, then reloads the list so the row disappears
export function useDeleteCityRoute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteCityRoute,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CITY_ROUTES_QUERY_KEY }),
  })
}

// Saves a new order for the routes on one page of a city.
// The page on screen is changed straight away, so the row doesn't jump back while the server saves.
export function useReorderCityRoutes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ cityId, routeIds }: { cityId: string; routeIds: string[]; page: number }) =>
      reorderCityRoutes(cityId, routeIds),
    onMutate: ({ cityId, routeIds, page }) => {
      const queryKey = [...CITY_ROUTES_QUERY_KEY, cityId, page]
      const oldPage = queryClient.getQueryData<CityRoutesPage>(queryKey)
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: CITY_ROUTES_QUERY_KEY }),
  })
}
