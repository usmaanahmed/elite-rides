// Role module ke TypeScript types
import { Types } from "mongoose";

// Form se aane wali values (validation ke baad)
export interface RoleInput {
  name: string;
  description: string;
  // e.g. ["bookings.view", "bookings.edit"]
  permissions: string[];
}

// Role jaisa database me save hota hai
export interface RoleRecord extends RoleInput {
  _id: Types.ObjectId;
}

// Role jaisa frontend ko bheja jaata hai
export interface RoleResponse extends RoleInput {
  id: string;
  // Is role par kitne employees hain
  employeeCount: number;
}
