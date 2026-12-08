import { API_URL } from '../../../shared/api/apiUrl'
import { NETWORK_ERROR_MESSAGE, readJsonResponse } from '../../../shared/api/readJsonResponse'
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
  formData.append('airports', JSON.stringify(personal.airports))

  formData.append('vehicleType', driving.vehicleType)
  formData.append('vehicleMakeModel', driving.vehicleMakeModel)
  formData.append('vehicleColour', driving.vehicleColour)
  formData.append('vehicleYear', driving.vehicleYear)
  formData.append('registrationNumber', driving.registrationNumber)

  for (const group of DRIVER_DOCUMENT_GROUPS) {
    for (const item of group.items) {
      const file = application.documents[item.key]
      if (file) {
        formData.append(item.key, file)
      }
    }
  }

  // No Content-Type header: the browser adds it (with the right boundary) for a FormData body
  let response: Response
  try {
    response = await fetch(`${API_URL}/public/drivers`, { method: 'POST', body: formData })
  } catch {
    // fetch only fails like this when the server cannot be reached
    throw new Error(NETWORK_ERROR_MESSAGE)
  }
  await readJsonResponse(response)
}
