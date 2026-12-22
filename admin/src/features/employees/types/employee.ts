// An employee as saved on the server
export type Employee = {
  id: string
  name: string
  email: string
  // "YYYY-MM-DD", or an empty text when not given
  dateOfBirth: string
  // Full link the <img> tag can load (null = no image)
  imageUrl: string | null
  role: { id: string; name: string }
  department: { id: string; name: string }
}

// A role or department for the dropdowns in the form
export type EmployeeOption = {
  id: string
  name: string
}

// An employee ready to be sent to the server
export type NewEmployee = {
  name: string
  email: string
  // Empty when editing means "keep the current password"
  password: string
  dateOfBirth: string
  roleId: string
  departmentId: string
  // A newly picked image (null = none picked)
  image: File | null
  // When editing: true means "delete the saved image"
  removeImage: boolean
}

// The values exactly as they sit in the Employee form
export type EmployeeFormValues = NewEmployee
