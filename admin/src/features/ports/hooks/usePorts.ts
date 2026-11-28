import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addPort, deletePort, editPort, getPorts } from '../api/portsApi'
import type { NewPort } from '../types/port'

// The name React Query uses to store the ports in its cache
export const PORTS_QUERY_KEY = ['ports']

// Loads the ports. Gives back the list plus loading / error info.
export function usePorts() {
  return useQuery({
    queryKey: PORTS_QUERY_KEY,
    queryFn: getPorts,
  })
}

// Saves a new port, then reloads the list so the table shows it
export function useAddPort() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addPort,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORTS_QUERY_KEY }),
  })
}

// Saves changes to a port, then reloads the list
export function useEditPort() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ portId, port }: { portId: string; port: NewPort }) => editPort(portId, port),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORTS_QUERY_KEY }),
  })
}

// Deletes a port, then reloads the list so the row disappears
export function useDeletePort() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePort,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PORTS_QUERY_KEY }),
  })
}
