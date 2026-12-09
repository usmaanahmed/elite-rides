import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { NewPartner, Partner } from '../types/partner'
import { withFullLogoUrl } from '../utils/withFullLogoUrl'

// A logo means the data has to be sent as FormData instead of JSON
function buildFormData(partner: NewPartner): FormData {
  const formData = new FormData()
  formData.append('name', partner.name)
  if (partner.logo) {
    formData.append('logo', partner.logo)
  }
  return formData
}

// Loads all partners
export async function getPartners(): Promise<Partner[]> {
  const response = await apiFetch('/partners')
  const partners = (await readJsonResponse(response)) as Partner[]
  return partners.map(withFullLogoUrl)
}

// Saves a new partner
export async function addPartner(partner: NewPartner): Promise<Partner> {
  const response = await apiFetch('/partners', { method: 'POST', body: buildFormData(partner) })
  const savedPartner = (await readJsonResponse(response)) as Partner
  return withFullLogoUrl(savedPartner)
}

// Saves changes to an existing partner (the logo is only sent when a new one was picked)
export async function editPartner(partnerId: string, partner: NewPartner): Promise<Partner> {
  const response = await apiFetch(`/partners/${partnerId}`, { method: 'PUT', body: buildFormData(partner) })
  const savedPartner = (await readJsonResponse(response)) as Partner
  return withFullLogoUrl(savedPartner)
}

// Deletes a partner (and its logo)
export async function deletePartner(partnerId: string): Promise<void> {
  const response = await apiFetch(`/partners/${partnerId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
