// Employee ke database queries (sirf queries, koi business logic nahi)
import { EmployeeModel } from "./employee.model.js";
import { EmployeeToSave } from "./employee.types.js";

// Role aur department ka naam saath le aata hai (role ki permissions bhi)
export function findAllEmployees() {
  return EmployeeModel.find().sort({ name: 1 }).populate("role", "name permissions").populate("department", "name").lean();
}

export function findEmployeeById(id: string) {
  return EmployeeModel.findById(id).populate("role", "name permissions").populate("department", "name").lean();
}

export function findEmployeeByEmail(email: string) {
  return EmployeeModel.findOne({ email }).populate("role", "name permissions").populate("department", "name").lean();
}

export function createEmployee(data: EmployeeToSave) {
  return EmployeeModel.create(data);
}

export function updateEmployeeById(id: string, data: Partial<EmployeeToSave>) {
  return EmployeeModel.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteEmployeeById(id: string) {
  return EmployeeModel.findByIdAndDelete(id).lean();
}

export function countEmployeesByRoleId(roleId: string) {
  return EmployeeModel.countDocuments({ role: roleId });
}

export function countEmployeesByDepartmentId(departmentId: string) {
  return EmployeeModel.countDocuments({ department: departmentId });
}

// Har role par kitne employees hain: [{ _id: roleId, count: 3 }]
export function countEmployeesGroupedByRole() {
  return EmployeeModel.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]);
}

// Har department me kitne employees hain: [{ _id: departmentId, count: 3 }]
export function countEmployeesGroupedByDepartment() {
  return EmployeeModel.aggregate([{ $group: { _id: "$department", count: { $sum: 1 } } }]);
}
