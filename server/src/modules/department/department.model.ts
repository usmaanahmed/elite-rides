// Department ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

const departmentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const DepartmentModel = model("Department", departmentSchema);
