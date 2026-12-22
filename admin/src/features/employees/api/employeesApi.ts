import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Employee, EmployeeOption, NewEmployee } from '../types/employee'
import { withFullImageUrl } from '../utils/withFullImageUrl'

// An image means the data has to be sent as FormData instead of JSON
function buildFormData(employee: NewEmployee): FormData {
  const formData = new FormData()
  formData.append('name', employee.name)
  formData.append('email', employee.email)
  formData.append('password', employee.password)
  formData.append('dateOfBirth', employee.dateOfBirth)
  formData.append('roleId', employee.roleId)
  formData.append('departmentId', employee.departmentId)
  formData.append('removeImage', String(employee.removeImage))
  if (employee.image) {
    formData.append('image', employee.image)
  }
  return formData
}

// Loads all employees
export async function getEmployees(): Promise<Employee[]> {
  const response = await apiFetch('/employees')
  const employees = (await readJsonResponse(response)) as Employee[]
  return employees.map(withFullImageUrl)
}

// Loads the roles for the form's role dropdown
export async function getRoleOptions(): Promise<EmployeeOption[]> {
  const response = await apiFetch('/employees/role-options')
  return (await readJsonResponse(response)) as EmployeeOption[]
}

// Loads the departments for the form's department dropdown
export async function getDepartmentOptions(): Promise<EmployeeOption[]> {
  const response = await apiFetch('/employees/department-options')
  return (await readJsonResponse(response)) as EmployeeOption[]
}

// Saves a new employee
export async function addEmployee(employee: NewEmployee): Promise<Employee> {
  const response = await apiFetch('/employees', { method: 'POST', body: buildFormData(employee) })
  const savedEmployee = (await readJsonResponse(response)) as Employee
  return withFullImageUrl(savedEmployee)
}

// Saves changes to an existing employee (the image is only sent when a new one was picked)
export async function editEmployee(employeeId: string, employee: NewEmployee): Promise<Employee> {
  const response = await apiFetch(`/employees/${employeeId}`, { method: 'PUT', body: buildFormData(employee) })
  const savedEmployee = (await readJsonResponse(response)) as Employee
  return withFullImageUrl(savedEmployee)
}

// Deletes an employee (and the image)
export async function deleteEmployee(employeeId: string): Promise<void> {
  const response = await apiFetch(`/employees/${employeeId}`, { method: 'DELETE' })
  await readJsonResponse(response)
}
