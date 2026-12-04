import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicCity } from '../types/city'

// Loads the cities with their routes for the home page
export async function getPublicCities(): Promise<PublicCity[]> {
  const response = await fetch(`${API_URL}/public/cities`)
  return (await readJsonResponse(response)) as PublicCity[]
}
