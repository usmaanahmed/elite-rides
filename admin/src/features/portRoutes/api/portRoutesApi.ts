import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PortRoute, PortRoutesPage, NewPortRoute } from '../types/portRoute'
import { withFullImageUrls } from '../utils/withFullImageUrls'

// Images mean the data has to be sent as FormData instead of JSON
function buildFormData(route: NewPortRoute): FormData {
  const formData = new FormData()
  formData.append('portId', route.portId)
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

// Loads one page of the routes of one port
export async function getPortRoutesPage(portId: string, page: number, limit: number): Promise<PortRoutesPage> {
  const query = new URLSearchParams({
    portId: portId,
    page: String(page),
    limit: String(limit),
  })
  const response = await apiFetch('/port-routes?' + query.toString())
  const routesPage = (await readJsonResponse(response)) as PortRoutesPage
  return { ...routesPage, items: routesPage.items.map(withFullImageUrls) }
}

// Saves a new route
export async function addPortRoute(route: NewPortRoute): Promise<PortRoute> {
  const response = await apiFetch('/port-routes', {
    method: 'POST',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as PortRoute
  return withFullImageUrls(savedRoute)
}

// Saves changes to an existing route
export async function editPortRoute(routeId: string, route: NewPortRoute): Promise<PortRoute> {
  const response = await apiFetch(`/port-routes/${routeId}`, {
    method: 'PUT',
    body: buildFormData(route),
  })
  const savedRoute = (await readJsonResponse(response)) as PortRoute
  return withFullImageUrls(savedRoute)
}

// Deletes a route (and its images)
export async function deletePortRoute(routeId: string): Promise<void> {
  const response = await apiFetch(`/port-routes/${routeId}`, {
    method: 'DELETE',
  })
  await readJsonResponse(response)
}

// Saves the new order of one port's routes (the first id is shown first)
export async function reorderPortRoutes(portId: string, routeIds: string[]): Promise<void> {
  const response = await apiFetch('/port-routes/reorder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ portId, routeIds }),
  })
  await readJsonResponse(response)
}
