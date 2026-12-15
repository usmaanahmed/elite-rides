import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addCity, deleteCity, editCity, getCities, reorderCities } from '../api/citiesApi'
import type { City, NewCity } from '../types/city'

// The name React Query uses to store the cities in its cache
export const CITIES_QUERY_KEY = ['cities']

// Loads the cities. Gives back the list plus loading / error info.
export function useCities() {
  return useQuery({
    queryKey: CITIES_QUERY_KEY,
    queryFn: getCities,
  })
}

// Saves a new city, then reloads the list so the table shows it
export function useAddCity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addCity,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CITIES_QUERY_KEY }),
  })
}

// Saves changes to a city, then reloads the list
export function useEditCity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ cityId, city }: { cityId: string; city: NewCity }) => editCity(cityId, city),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CITIES_QUERY_KEY }),
  })
}

// Deletes a city, then reloads the list so the row disappears
export function useDeleteCity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteCity,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CITIES_QUERY_KEY }),
  })
}

// Saves the order after the admin drags a card. The page shows the new order straight away,
// and if saving fails the real order is loaded again from the server.
export function useReorderCities() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: reorderCities,
    onMutate: (cityIds: string[]) => {
      const oldCities = queryClient.getQueryData<City[]>(CITIES_QUERY_KEY)
      if (!oldCities) return

      const newCities: City[] = []
      for (const cityId of cityIds) {
        const city = oldCities.find((item) => item.id === cityId)
        if (city) {
          newCities.push(city)
        }
      }
      queryClient.setQueryData(CITIES_QUERY_KEY, newCities)
    },
    onError: () => queryClient.invalidateQueries({ queryKey: CITIES_QUERY_KEY }),
  })
}
