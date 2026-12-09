import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Driver } from '../types/driver'

// Loads all driver applications
export async function getDrivers(): Promise<Driver[]> {
  const response = await apiFetch('/drivers')
  return (await readJsonResponse(response)) as Driver[]
}

// Deletes a driver application (and its uploaded documents)
export async function deleteDriver(driverId: string): Promise<void> {
  const response = await apiFetch(`/drivers/${driverId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}

// Downloads one document of a driver and opens it in a new tab.
// Documents are private, so they can only be fetched with the admin's login (a plain link would not work).
export async function openDriverDocument(driverId: string, documentKey: string): Promise<void> {
  // Open the tab first (a tab opened after waiting for the download can be blocked by the browser)
  const newTab = window.open('', '_blank')

  const response = await apiFetch(`/drivers/${driverId}/documents/${documentKey}`)
  if (!response.ok) {
    newTab?.close()
    throw new Error('The document could not be opened')
  }

  const fileBlob = await response.blob()
  const fileUrl = URL.createObjectURL(fileBlob)
  if (newTab) {
    newTab.location.href = fileUrl
  }
}
