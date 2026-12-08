import { useMutation } from '@tanstack/react-query'
import { sendSupplierRegistration } from '../api/suppliersApi'

// Sends the registration to the server. Gives back loading / error info.
export function useSendSupplierRegistration() {
  return useMutation({
    mutationFn: sendSupplierRegistration,
  })
}
