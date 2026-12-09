import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Supplier } from '../types/supplier'

// Loads all supplier registrations
export async function getSuppliers(): Promise<Supplier[]> {
  const response = await apiFetch('/suppliers')
  return (await readJsonResponse(response)) as Supplier[]
}

// Changes a supplier's status (used to block and unblock)
export async function updateSupplierStatus(supplierId: string, status: string): Promise<Supplier> {
  const response = await apiFetch(`/suppliers/${supplierId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: status }),
  })
  return (await readJsonResponse(response)) as Supplier
}

// Deletes a supplier
export async function deleteSupplier(supplierId: string): Promise<void> {
  const response = await apiFetch(`/suppliers/${supplierId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
