import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PermissionOptions, Role, RoleFormValues } from '../types/role'

const jsonHeaders = { 'Content-Type': 'application/json' }

// Loads all roles
export async function getRoles(): Promise<Role[]> {
  const response = await apiFetch('/roles')
  return (await readJsonResponse(response)) as Role[]
}

// Loads the list of pages and actions a role can be given
export async function getPermissionOptions(): Promise<PermissionOptions> {
  const response = await apiFetch('/roles/permission-options')
  return (await readJsonResponse(response)) as PermissionOptions
}

// Saves a new role
export async function addRole(role: RoleFormValues): Promise<Role> {
  const response = await apiFetch('/roles', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(role) })
  return (await readJsonResponse(response)) as Role
}

// Saves changes to an existing role
export async function editRole(roleId: string, role: RoleFormValues): Promise<Role> {
  const response = await apiFetch(`/roles/${roleId}`, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(role) })
  return (await readJsonResponse(response)) as Role
}

// Deletes a role (the server refuses when employees still have it)
export async function deleteRole(roleId: string): Promise<void> {
  const response = await apiFetch(`/roles/${roleId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
