import { useQuery } from '@tanstack/react-query'
import { getPublicPortById, getPublicPorts } from '../api/portsApi'

// Ports change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The ports shown in the "Ports" section of the home page
export function usePublicPorts() {
  return useQuery({
    queryKey: ['public-ports'],
    queryFn: getPublicPorts,
    staleTime: FIVE_MINUTES,
  })
}

// One port, for its detail page. A missing port (404) is not retried.
export function usePublicPort(portId: string) {
  return useQuery({
    queryKey: ['public-port', portId],
    queryFn: () => getPublicPortById(portId),
    enabled: portId !== '',
    staleTime: FIVE_MINUTES,
    retry: false,
  })
}
