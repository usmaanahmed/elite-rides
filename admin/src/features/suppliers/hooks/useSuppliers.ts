import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteSupplier, getSuppliers, updateSupplierStatus } from '../api/suppliersApi'

// Loads the suppliers. Gives back the list plus loading / error info.
export function useSuppliers() {
  return useQuery({
    queryKey: ['suppliers'],
    queryFn: getSuppliers,
  })
}

// Changes a supplier's status (block / unblock), then reloads the list
export function useUpdateSupplierStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplierId, status }: { supplierId: string; status: string }) =>
      updateSupplierStatus(supplierId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  })
}

// Deletes a supplier, then reloads the list so the row disappears
export function useDeleteSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteSupplier,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  })
}
