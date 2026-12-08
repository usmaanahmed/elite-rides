import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Supplier } from '../types/supplier'

// Loads all supplier registrations
export async function getSuppliers(): Promise<Supplier[]> {
  const response = await apiFetch('/suppliers')
  return (await readJsonResponse(response)) as Supplier[]
}
