// Employee ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

const employeeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    // "YYYY-MM-DD", khali bhi ho sakti hai
    dateOfBirth: { type: String, default: "" },
    // Khali = image nahi lagayi
    imageFileName: { type: String, default: "" },
    role: { type: Schema.Types.ObjectId, ref: "Role", required: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
  },
  { timestamps: true }
);

export const EmployeeModel = model("Employee", employeeSchema);
