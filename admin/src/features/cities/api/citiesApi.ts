import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { City, NewCity } from '../types/city'
import { withFullImageUrls } from '../utils/withFullImageUrls'

// Images mean the data has to be sent as FormData instead of JSON
function buildFormData(city: NewCity): FormData {
  const formData = new FormData()
  formData.append('name', city.name)
  formData.append('address', city.address)
  formData.append('description', city.description)

  for (const file of city.newImages) {
    formData.append('images', file)
  }
  // The "[]" tells the server this field is a list, even when it holds only one name
  for (const fileName of city.removedImages) {
    formData.append('removedImages[]', fileName)
  }
  return formData
}

// Loads all cities
export async function getCities(): Promise<City[]> {
  const response = await apiFetch('/cities')
  const cities = (await readJsonResponse(response)) as City[]
  return cities.map(withFullImageUrls)
}

// Saves a new city
export async function addCity(city: NewCity): Promise<City> {
  const response = await apiFetch('/cities', { method: 'POST', body: buildFormData(city) })
  const savedCity = (await readJsonResponse(response)) as City
  return withFullImageUrls(savedCity)
}

// Saves changes to an existing city
export async function editCity(cityId: string, city: NewCity): Promise<City> {
  const response = await apiFetch(`/cities/${cityId}`, { method: 'PUT', body: buildFormData(city) })
  const savedCity = (await readJsonResponse(response)) as City
  return withFullImageUrls(savedCity)
}

// Deletes a city (and its images)
export async function deleteCity(cityId: string): Promise<void> {
  const response = await apiFetch(`/cities/${cityId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}

// Saves the new order of the cities (the first id is shown first on the website)
export async function reorderCities(cityIds: string[]): Promise<void> {
  const response = await apiFetch('/cities/reorder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cityIds: cityIds }),
  })
  await readJsonResponse(response)
}
