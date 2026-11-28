import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Port, NewPort } from '../types/port'
import { withFullImageUrls } from '../utils/withFullImageUrls'

// Images mean the data has to be sent as FormData instead of JSON
function buildFormData(port: NewPort): FormData {
  const formData = new FormData()
  formData.append('name', port.name)
  formData.append('description', port.description)
  formData.append('address', port.address)
  // The prices go as one piece of JSON text, the server reads them back into a list
  formData.append('prices', JSON.stringify(port.prices))

  for (const file of port.newImages) {
    formData.append('images', file)
  }
  // The "[]" tells the server this field is a list, even when it holds only one name
  for (const fileName of port.removedImages) {
    formData.append('removedImages[]', fileName)
  }
  return formData
}

// Loads all ports
export async function getPorts(): Promise<Port[]> {
  const response = await apiFetch('/ports')
  const ports = (await readJsonResponse(response)) as Port[]
  return ports.map(withFullImageUrls)
}

// Saves a new port
export async function addPort(port: NewPort): Promise<Port> {
  const response = await apiFetch('/ports', { method: 'POST', body: buildFormData(port) })
  const savedPort = (await readJsonResponse(response)) as Port
  return withFullImageUrls(savedPort)
}

// Saves changes to an existing port
export async function editPort(portId: string, port: NewPort): Promise<Port> {
  const response = await apiFetch(`/ports/${portId}`, { method: 'PUT', body: buildFormData(port) })
  const savedPort = (await readJsonResponse(response)) as Port
  return withFullImageUrls(savedPort)
}

// Deletes a port (and its images)
export async function deletePort(portId: string): Promise<void> {
  const response = await apiFetch(`/ports/${portId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
