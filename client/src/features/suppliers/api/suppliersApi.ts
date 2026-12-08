import { API_URL } from '../../../shared/api/apiUrl'
import { NETWORK_ERROR_MESSAGE, readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { SupplierFormValues } from '../types/supplier'

// Sends the supplier registration to the server
export async function sendSupplierRegistration(values: SupplierFormValues): Promise<void> {
  const body = {
    ...values,
    // The radio buttons give "yes" / "no", the server wants true / false
    acceptPaymentToDriver: values.acceptPaymentToDriver === 'yes',
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/public/suppliers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    // fetch only fails like this when the server cannot be reached
    throw new Error(NETWORK_ERROR_MESSAGE)
  }
  await readJsonResponse(response)
}
