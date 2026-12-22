// A department as saved on the server
export type Department = {
  id: string
  name: string
  description: string
  // How many employees are in this department
  employeeCount: number
}

// The values exactly as they sit in the Department form
export type DepartmentFormValues = {
  name: string
  description: string
}
