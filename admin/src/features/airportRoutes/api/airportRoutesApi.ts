import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { AirportRoute, AirportRoutesPage, NewAirportRoute } from '../types/airportRoute'
import { withFullImageUrls } from '../utils/withFullImageUrls'

// Images mean the data has to be sent as FormData instead of JSON
function buildFormData(route: NewAirportRoute): FormData {
  const formData = new FormData()
  formData.append('airportId', route.airportId)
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

// Loads one page of the routes of one airport
export async function getAirportRoutesPage(airportId: string, page: number, limit: number): Promise<AirportRoutesPage> {
  const query = new URLSearchParams({
    airportId: airportId,
    page: String(page),
    limit: String(limit),
  })
  const response = await apiFetch('/airport-routes?' + query.toString())
  const routesPage = (await readJsonResponse(response)) as AirportRoutesPage
  return { ...routesPage, items: routesPage.items.map(withFullImageUrls) }
}

// Saves a new route
export async function addAirportRoute(route: NewAirportRoute): Promise<AirportRoute> {
  const response = await apiFetch('/airport-routes', {
    method: 'POST',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as AirportRoute
  return withFullImageUrls(savedRoute)
}

// Saves changes to an existing route
export async function editAirportRoute(routeId: string, route: NewAirportRoute): Promise<AirportRoute> {
  const response = await apiFetch(`/airport-routes/${routeId}`, {
    method: 'PUT',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as AirportRoute
  return withFullImageUrls(savedRoute)
}

// Deletes a route (and its images)
export async function deleteAirportRoute(routeId: string): Promise<void> {
  const response = await apiFetch(`/airport-routes/${routeId}`, {
    method: 'DELETE',
  })
  await readJsonResponse(response)
}

// Saves the new order of one airport's routes (the first id is shown first)
export async function reorderAirportRoutes(airportId: string, routeIds: string[]): Promise<void> {
  const response = await apiFetch('/airport-routes/reorder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ airportId, routeIds }),
  })
  await readJsonResponse(response)
}
