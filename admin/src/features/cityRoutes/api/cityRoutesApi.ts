import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { CityRoute, NewCityRoute } from '../types/cityRoute'

// City routes have no images, so the data goes to the server as plain JSON
function buildJsonRequest(method: string, route: NewCityRoute): RequestInit {
  return {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(route),
  }
}

// Loads all routes (of every city)
export async function getCityRoutes(): Promise<CityRoute[]> {
  const response = await apiFetch('/city-routes')
  return (await readJsonResponse(response)) as CityRoute[]
}

// Saves a new route
export async function addCityRoute(route: NewCityRoute): Promise<CityRoute> {
  const response = await apiFetch('/city-routes', buildJsonRequest('POST', route))
  return (await readJsonResponse(response)) as CityRoute
}

// Saves changes to an existing route
export async function editCityRoute(routeId: string, route: NewCityRoute): Promise<CityRoute> {
  const response = await apiFetch(`/city-routes/${routeId}`, buildJsonRequest('PUT', route))
  return (await readJsonResponse(response)) as CityRoute
}

// Deletes a route
export async function deleteCityRoute(routeId: string): Promise<void> {
  const response = await apiFetch(`/city-routes/${routeId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
