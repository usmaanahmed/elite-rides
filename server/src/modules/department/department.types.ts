// Department module ke TypeScript types
import { Types } from "mongoose";

// Form se aane wali values (validation ke baad)
export interface DepartmentInput {
  name: string;
  description: string;
}

// Department jaisa database me save hota hai
export interface DepartmentRecord extends DepartmentInput {
  _id: Types.ObjectId;
}

// Department jaisa frontend ko bheja jaata hai
export interface DepartmentResponse extends DepartmentInput {
  id: string;
  // Is department me kitne employees hain
  employeeCount: number;
}
