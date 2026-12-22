import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDepartment, deleteDepartment, editDepartment, getDepartments } from '../api/departmentsApi'
import type { DepartmentFormValues } from '../types/department'

// The name React Query uses to store the departments in its cache
export const DEPARTMENTS_QUERY_KEY = ['departments']

// Loads the departments. Gives back the list plus loading / error info.
export function useDepartments() {
  return useQuery({ queryKey: DEPARTMENTS_QUERY_KEY, queryFn: getDepartments })
}

// After any change the department list AND the employee lists must reload
// (employees show their department name, and the employee form's dropdown uses the list)
function useRefreshAfterChange() {
  const queryClient = useQueryClient()

  return function refresh() {
    queryClient.invalidateQueries({ queryKey: DEPARTMENTS_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: ['employees'] })
  }
}

export function useAddDepartment() {
  const refresh = useRefreshAfterChange()
  return useMutation({ mutationFn: addDepartment, onSuccess: refresh })
}

export function useEditDepartment() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ departmentId, department }: { departmentId: string; department: DepartmentFormValues }) =>
      editDepartment(departmentId, department),
    onSuccess: refresh,
  })
}

export function useDeleteDepartment() {
  const refresh = useRefreshAfterChange()
  return useMutation({ mutationFn: deleteDepartment, onSuccess: refresh })
}
