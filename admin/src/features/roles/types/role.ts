// A role as saved on the server
export type Role = {
  id: string
  name: string
  description: string
  // e.g. ["bookings.view", "bookings.edit"]
  permissions: string[]
  // How many employees have this role
  employeeCount: number
}

// One page of the admin that permissions can be given for
export type PermissionModule = {
  // e.g. "drivers"
  key: string
  // e.g. "Drivers"
  label: string
  // The section it belongs to, e.g. "Content"
  group: string
}

// What the server says can be given: the pages and the actions (view, create, edit, delete)
export type PermissionOptions = {
  modules: PermissionModule[]
  actions: string[]
}

// The values exactly as they sit in the Role form
export type RoleFormValues = {
  name: string
  description: string
  permissions: string[]
}
