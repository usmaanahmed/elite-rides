import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { StationRoute, NewStationRoute } from '../types/stationRoute'
import { withFullImageUrls } from '../utils/withFullImageUrls'

// Images mean the data has to be sent as FormData instead of JSON
function buildFormData(route: NewStationRoute): FormData {
  const formData = new FormData()
  formData.append('stationId', route.stationId)
  formData.append('name', route.name)
  formData.append('description', route.description)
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

// Loads all routes (of every station)
export async function getStationRoutes(): Promise<StationRoute[]> {
  const response = await apiFetch('/station-routes')
  const routes = (await readJsonResponse(response)) as StationRoute[]
  return routes.map(withFullImageUrls)
}

// Saves a new route
export async function addStationRoute(route: NewStationRoute): Promise<StationRoute> {
  const response = await apiFetch('/station-routes', { method: 'POST', body: buildFormData(route) })
  const savedRoute = (await readJsonResponse(response)) as StationRoute
  return withFullImageUrls(savedRoute)
}

// Saves changes to an existing route
export async function editStationRoute(routeId: string, route: NewStationRoute): Promise<StationRoute> {
  const response = await apiFetch(`/station-routes/${routeId}`, { method: 'PUT', body: buildFormData(route) })
  const savedRoute = (await readJsonResponse(response)) as StationRoute
  return withFullImageUrls(savedRoute)
}

// Deletes a route (and its images)
export async function deleteStationRoute(routeId: string): Promise<void> {
  const response = await apiFetch(`/station-routes/${routeId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
