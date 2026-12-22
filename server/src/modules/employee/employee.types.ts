// Employee module ke TypeScript types
import { Types } from "mongoose";

// Form se aane wali values (validation ke baad)
export interface EmployeeInput {
  name: string;
  // Employee isi email aur password se login karta hai
  email: string;
  // Add me zaroori hai. Edit me khali ho to purana password rehta hai
  password?: string;
  // "YYYY-MM-DD" ya khali
  dateOfBirth?: string;
  roleId: string;
  departmentId: string;
  // Edit me "true" ho to purani image hata do
  removeImage?: string;
}

// Employee jaisa database me save hota hai (role aur department populate ho kar aate hain)
export interface EmployeeRecord {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  dateOfBirth: string;
  // Sirf file ka naam, e.g. "1700000000-123.png". Khali = image nahi
  imageFileName: string;
  role: { _id: Types.ObjectId; name: string; permissions: string[] };
  department: { _id: Types.ObjectId; name: string };
}

// Database me save karne wali values
export interface EmployeeToSave {
  name: string;
  email: string;
  passwordHash?: string;
  dateOfBirth: string;
  imageFileName?: string;
  role: string;
  department: string;
}

// Employee jaisa frontend ko bheja jaata hai
export interface EmployeeResponse {
  id: string;
  name: string;
  email: string;
  dateOfBirth: string;
  // e.g. "/uploads/employees/1700000000-123.png" ya null
  imageUrl: string | null;
  role: { id: string; name: string };
  department: { id: string; name: string };
}

// Dropdown ke liye: sirf id aur naam
export interface EmployeeOption {
  id: string;
  name: string;
}

// Login ke liye employee ki maloomat
export interface EmployeeLoginDetails {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  roleName: string;
  permissions: string[];
}

// Role ya department ke hisab se employees ki ginti, e.g. { "abc123": 4 }
export interface EmployeeCounts {
  [id: string]: number;
}
