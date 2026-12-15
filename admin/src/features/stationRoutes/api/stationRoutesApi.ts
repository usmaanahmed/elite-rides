import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { StationRoute, StationRoutesPage, NewStationRoute } from '../types/stationRoute'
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

// Loads one page of the routes of one station
export async function getStationRoutesPage(stationId: string, page: number, limit: number): Promise<StationRoutesPage> {
  const query = new URLSearchParams({
    stationId: stationId,
    page: String(page),
    limit: String(limit),
  })
  const response = await apiFetch('/station-routes?' + query.toString())
  const routesPage = (await readJsonResponse(response)) as StationRoutesPage
  return { ...routesPage, items: routesPage.items.map(withFullImageUrls) }
}

// Saves a new route
export async function addStationRoute(route: NewStationRoute): Promise<StationRoute> {
  const response = await apiFetch('/station-routes', {
    method: 'POST',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as StationRoute
  return withFullImageUrls(savedRoute)
}

// Saves changes to an existing route
export async function editStationRoute(routeId: string, route: NewStationRoute): Promise<StationRoute> {
  const response = await apiFetch(`/station-routes/${routeId}`, {
    method: 'PUT',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as StationRoute
  return withFullImageUrls(savedRoute)
}

// Deletes a route (and its images)
export async function deleteStationRoute(routeId: string): Promise<void> {
  const response = await apiFetch(`/station-routes/${routeId}`, {
    method: 'DELETE',
  })
  await readJsonResponse(response)
}

// Saves the new order of one station's routes (the first id is shown first)
export async function reorderStationRoutes(stationId: string, routeIds: string[]): Promise<void> {
  const response = await apiFetch('/station-routes/reorder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stationId, routeIds }),
  })
  await readJsonResponse(response)
}
