export type Admin = {
  id: string
  name: string
  email: string
  // The real admin can do everything. An employee can only do what their role allows.
  isSuperAdmin: boolean
  // e.g. "Manager" or "Super Admin"
  roleName: string
  // e.g. ["bookings.view", "bookings.edit"]. Empty for the super admin (who is allowed everything).
  permissions: string[]
}

export type LoginInput = {
  email: string
  password: string
}

export type LoginResult = {
  token: string
  admin: Admin
}
