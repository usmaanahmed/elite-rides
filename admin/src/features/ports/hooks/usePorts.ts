import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addPort, deletePort, editPort, getPorts, reorderPorts } from '../api/portsApi'
import type { Port, NewPort } from '../types/port'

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

// Saves the order after the admin drags a row. The table shows the new order straight away,
// and if saving fails the real order is loaded again from the server.
export function useReorderPorts() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: reorderPorts,
    onMutate: (portIds: string[]) => {
      const oldPorts = queryClient.getQueryData<Port[]>(PORTS_QUERY_KEY)
      if (!oldPorts) return

      const newPorts: Port[] = []
      for (const portId of portIds) {
        const port = oldPorts.find((item) => item.id === portId)
        if (port) {
          newPorts.push(port)
        }
      }
      queryClient.setQueryData(PORTS_QUERY_KEY, newPorts)
    },
    onError: () => queryClient.invalidateQueries({ queryKey: PORTS_QUERY_KEY }),
  })
}
