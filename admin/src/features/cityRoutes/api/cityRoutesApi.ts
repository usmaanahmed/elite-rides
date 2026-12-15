import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { CityRoute, CityRoutesPage, NewCityRoute } from '../types/cityRoute'
import { withFullImageUrls } from '../utils/withFullImageUrls'

// Images mean the data has to be sent as FormData instead of JSON
function buildFormData(route: NewCityRoute): FormData {
  const formData = new FormData()
  formData.append('cityId', route.cityId)
  formData.append('name', route.name)
  formData.append('address', route.address)
  // The prices go as one piece of JSON text, the server reads them back into a list
  formData.append('prices', JSON.stringify(route.prices))

  for (const file of route.newImages) {
    formData.append('images', file)
  }
  // The "[]" tells the server this field is a list, even when it holds only one name
  for (const fileName of route.removedImages) {
    formData.append('removedImages[]', fileName)
  }
  return formData
}

// Loads one page of the routes of one city
export async function getCityRoutesPage(cityId: string, page: number, limit: number): Promise<CityRoutesPage> {
  const query = new URLSearchParams({
    cityId: cityId,
    page: String(page),
    limit: String(limit),
  })
  const response = await apiFetch('/city-routes?' + query.toString())
  const routesPage = (await readJsonResponse(response)) as CityRoutesPage
  return { ...routesPage, items: routesPage.items.map(withFullImageUrls) }
}

// Saves a new route
export async function addCityRoute(route: NewCityRoute): Promise<CityRoute> {
  const response = await apiFetch('/city-routes', {
    method: 'POST',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as CityRoute
  return withFullImageUrls(savedRoute)
}

// Saves changes to an existing route
export async function editCityRoute(routeId: string, route: NewCityRoute): Promise<CityRoute> {
  const response = await apiFetch(`/city-routes/${routeId}`, {
    method: 'PUT',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as CityRoute
  return withFullImageUrls(savedRoute)
}

// Deletes a route (and its images)
export async function deleteCityRoute(routeId: string): Promise<void> {
  const response = await apiFetch(`/city-routes/${routeId}`, {
    method: 'DELETE',
  })
  await readJsonResponse(response)
}

// Saves the new order of one city's routes (the first id is shown first)
export async function reorderCityRoutes(cityId: string, routeIds: string[]): Promise<void> {
  const response = await apiFetch('/city-routes/reorder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cityId, routeIds }),
  })
  await readJsonResponse(response)
}
