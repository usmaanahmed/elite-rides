// Department ke database queries (sirf queries, koi business logic nahi)
import { DepartmentModel } from "./department.model.js";
import { DepartmentInput } from "./department.types.js";

export function findAllDepartments() {
  return DepartmentModel.find().sort({ name: 1 }).lean();
}

export function findDepartmentById(id: string) {
  return DepartmentModel.findById(id).lean();
}

// Same naam (chhote/bade harf ka farq nahi) ka department dhoondta hai
export function findDepartmentByName(name: string) {
  return DepartmentModel.findOne({ name: { $regex: "^" + escapeForRegex(name) + "$", $options: "i" } }).lean();
}

// Naam me ( ) . jaise special characters ho to regex na bigaren
function escapeForRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function createDepartment(data: DepartmentInput) {
  return DepartmentModel.create(data);
}

export function updateDepartmentById(id: string, data: DepartmentInput) {
  return DepartmentModel.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteDepartmentById(id: string) {
  return DepartmentModel.findByIdAndDelete(id).lean();
}
