import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addRole, deleteRole, editRole, getPermissionOptions, getRoles } from '../api/rolesApi'
import type { RoleFormValues } from '../types/role'

// The name React Query uses to store the roles in its cache
export const ROLES_QUERY_KEY = ['roles']

// Loads the roles. Gives back the list plus loading / error info.
export function useRoles() {
  return useQuery({ queryKey: ROLES_QUERY_KEY, queryFn: getRoles })
}

// Loads the pages and actions shown in the permissions table (they never change while the app is open)
export function usePermissionOptions() {
  return useQuery({ queryKey: ['permission-options'], queryFn: getPermissionOptions, staleTime: Infinity })
}

// After any change the role list AND the employee lists must reload
// (employees show their role name, and the employee form's dropdown uses the list)
function useRefreshAfterChange() {
  const queryClient = useQueryClient()

  return function refresh() {
    queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY })
    queryClient.invalidateQueries({ queryKey: ['employees'] })
  }
}

export function useAddRole() {
  const refresh = useRefreshAfterChange()
  return useMutation({ mutationFn: addRole, onSuccess: refresh })
}

export function useEditRole() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ roleId, role }: { roleId: string; role: RoleFormValues }) => editRole(roleId, role),
    onSuccess: refresh,
  })
}

export function useDeleteRole() {
  const refresh = useRefreshAfterChange()
  return useMutation({ mutationFn: deleteRole, onSuccess: refresh })
}
