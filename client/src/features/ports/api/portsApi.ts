import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicPort } from '../types/port'

// Loads the ports for the home page (name, description, address, photos)
export async function getPublicPorts(): Promise<PublicPort[]> {
  const response = await fetch(`${API_URL}/public/ports`)
  return (await readJsonResponse(response)) as PublicPort[]
}

// Loads one port for its detail page
export async function getPublicPortById(portId: string): Promise<PublicPort> {
  const response = await fetch(`${API_URL}/public/ports/${encodeURIComponent(portId)}`)
  return (await readJsonResponse(response)) as PublicPort
}
