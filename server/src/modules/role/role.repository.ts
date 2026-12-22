// Role ke database queries (sirf queries, koi business logic nahi)
import { RoleModel } from "./role.model.js";
import { RoleInput } from "./role.types.js";

export function findAllRoles() {
  return RoleModel.find().sort({ name: 1 }).lean();
}

export function findRoleById(id: string) {
  return RoleModel.findById(id).lean();
}

// Same naam (chhote/bade harf ka farq nahi) ka role dhoondta hai
export function findRoleByName(name: string) {
  return RoleModel.findOne({ name: { $regex: "^" + escapeForRegex(name) + "$", $options: "i" } }).lean();
}

// Naam me ( ) . jaise special characters ho to regex na bigaren
function escapeForRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function createRole(data: RoleInput) {
  return RoleModel.create(data);
}

export function updateRoleById(id: string, data: RoleInput) {
  return RoleModel.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteRoleById(id: string) {
  return RoleModel.findByIdAndDelete(id).lean();
}
