import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicPartner } from '../types/partner'

// Loads the partners for the home page "Partner With Us" section
export async function getPublicPartners(): Promise<PublicPartner[]> {
  const response = await fetch(`${API_URL}/public/partners`)
  return (await readJsonResponse(response)) as PublicPartner[]
}
