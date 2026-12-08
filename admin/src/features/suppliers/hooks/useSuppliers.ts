import { useQuery } from '@tanstack/react-query'
import { getSuppliers } from '../api/suppliersApi'

// Loads the suppliers. Gives back the list plus loading / error info.
export function useSuppliers() {
  return useQuery({
    queryKey: ['suppliers'],
    queryFn: getSuppliers,
  })
}
