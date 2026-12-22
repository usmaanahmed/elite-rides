// Role ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

const roleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    permissions: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const RoleModel = model("Role", roleSchema);
