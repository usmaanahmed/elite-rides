import { useMutation } from '@tanstack/react-query'
import { sendDriverApplication } from '../api/driversApi'

// Sends the whole application to the server. Gives back loading / error info.
export function useSendDriverApplication() {
  return useMutation({
    mutationFn: sendDriverApplication,
  })
}
