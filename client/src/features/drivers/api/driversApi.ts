import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import { DRIVER_DOCUMENT_GROUPS } from '../constants/driverDocuments'
import type { DriverApplication } from '../types/driver'

// Sends the whole application (details + 7 documents) to the server as one form
export async function sendDriverApplication(application: DriverApplication): Promise<void> {
  const formData = new FormData()

  const { personal, driving } = application
  formData.append('fullName', personal.fullName)
  formData.append('phone', personal.phone)
  formData.append('pin', personal.pin)
  formData.append('confirmPin', personal.confirmPin)
  formData.append('email', personal.email)
  formData.append('city', personal.city)
  formData.append('preferredLanguage', personal.preferredLanguage)
  // A list can't be sent as one field, so it is sent as text, e.g. '["English","Urdu"]'
  formData.append('languages', JSON.stringify(personal.languages))
  formData.append('areaName', personal.areaName)
  formData.append('postcode', personal.postcode)
  formData.append('address', personal.address)

  formData.append('vehicleType', driving.vehicleType)
  formData.append('vehicleMakeModel', driving.vehicleMakeModel)
  formData.append('vehicleColour', driving.vehicleColour)
  formData.append('vehicleYear', driving.vehicleYear)
  formData.append('registrationNumber', driving.registrationNumber)
  formData.append('licenceNumber', driving.licenceNumber)

  for (const group of DRIVER_DOCUMENT_GROUPS) {
    for (const item of group.items) {
      const file = application.documents[item.key]
      if (file) {
        formData.append(item.key, file)
      }
    }
  }

  // No Content-Type header: the browser adds it (with the right boundary) for a FormData body
  const response = await fetch(`${API_URL}/public/drivers`, { method: 'POST', body: formData })
  await readJsonResponse(response)
}
