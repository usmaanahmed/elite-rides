import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addCity, deleteCity, editCity, getCities } from '../api/citiesApi'
import type { NewCity } from '../types/city'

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
