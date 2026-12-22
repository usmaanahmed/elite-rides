import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Department, DepartmentFormValues } from '../types/department'

const jsonHeaders = { 'Content-Type': 'application/json' }

// Loads all departments
export async function getDepartments(): Promise<Department[]> {
  const response = await apiFetch('/departments')
  return (await readJsonResponse(response)) as Department[]
}

// Saves a new department
export async function addDepartment(department: DepartmentFormValues): Promise<Department> {
  const response = await apiFetch('/departments', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(department) })
  return (await readJsonResponse(response)) as Department
}

// Saves changes to an existing department
export async function editDepartment(departmentId: string, department: DepartmentFormValues): Promise<Department> {
  const response = await apiFetch(`/departments/${departmentId}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(department),
  })
  return (await readJsonResponse(response)) as Department
}

// Deletes a department (the server refuses when employees are still in it)
export async function deleteDepartment(departmentId: string): Promise<void> {
  const response = await apiFetch(`/departments/${departmentId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
