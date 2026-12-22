import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addEmployee,
  deleteEmployee,
  editEmployee,
  getDepartmentOptions,
  getEmployees,
  getRoleOptions,
} from '../api/employeesApi'
import type { NewEmployee } from '../types/employee'

// The name React Query uses to store the employees in its cache.
// Role / department changes reload everything that starts with 'employees'.
export const EMPLOYEES_QUERY_KEY = ['employees']

// Loads the employees. Gives back the list plus loading / error info.
export function useEmployees() {
  return useQuery({ queryKey: EMPLOYEES_QUERY_KEY, queryFn: getEmployees })
}

// Roles for the form's dropdown
export function useRoleOptions() {
  return useQuery({ queryKey: [...EMPLOYEES_QUERY_KEY, 'role-options'], queryFn: getRoleOptions })
}

// Departments for the form's dropdown
export function useDepartmentOptions() {
  return useQuery({ queryKey: [...EMPLOYEES_QUERY_KEY, 'department-options'], queryFn: getDepartmentOptions })
}

// Saves a new employee, then reloads the lists (the role and department counts change too)
export function useAddEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export function useEditEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ employeeId, employee }: { employeeId: string; employee: NewEmployee }) => editEmployee(employeeId, employee),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}
