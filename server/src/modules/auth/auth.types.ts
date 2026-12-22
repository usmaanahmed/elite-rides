// Auth module ke TypeScript types

export interface LoginInput {
  email: string;
  password: string;
}

// Login/me response me jo admin data frontend ko jata hai (passwordHash kabhi nahi)
export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  // Asli admin (sab kuch kar sakta hai) ya employee (sirf role ki permissions)
  isSuperAdmin: boolean;
  // Employee ka role, e.g. "Manager". Admin ke liye "Super Admin"
  roleName: string;
  // e.g. ["bookings.view", "bookings.edit"]. Super admin ke liye khali (usay sab allowed hai)
  permissions: string[];
}

export interface LoginResult {
  token: string;
  admin: AuthenticatedAdmin;
}
