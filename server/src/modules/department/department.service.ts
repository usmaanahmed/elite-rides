// Department ki business logic
// Note: department aur employee service ek doosre ko use karti hain (department ke employees ginne ke liye)
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { countEmployeesPerDepartment, countEmployeesInDepartment } from "../employee/employee.service.js";
import {
  createDepartment as saveDepartment,
  deleteDepartmentById,
  findAllDepartments,
  findDepartmentById,
  findDepartmentByName,
  updateDepartmentById,
} from "./department.repository.js";
import { DepartmentInput, DepartmentRecord, DepartmentResponse } from "./department.types.js";

// Database wala department frontend ke format me badalta hai
function toDepartmentResponse(department: DepartmentRecord, employeeCount: number): DepartmentResponse {
  return {
    id: department._id.toString(),
    name: department.name,
    description: department.description,
    employeeCount: employeeCount,
  };
}

export async function getAllDepartments(): Promise<DepartmentResponse[]> {
  const departments = await findAllDepartments();
  const countsByDepartment = await countEmployeesPerDepartment();

  const responses: DepartmentResponse[] = [];
  for (const department of departments) {
    const departmentId = department._id.toString();
    const employeeCount = countsByDepartment[departmentId] || 0;
    responses.push(toDepartmentResponse(department as unknown as DepartmentRecord, employeeCount));
  }
  return responses;
}

// Department dhoondta hai, na mile to 404 error. Employee service bhi isay istemal karti hai
export async function getDepartmentOrFail(id: string): Promise<DepartmentRecord> {
  if (!isValidObjectId(id)) {
    throw new AppError("Department not found", 404);
  }

  const department = await findDepartmentById(id);
  if (!department) {
    throw new AppError("Department not found", 404);
  }
  return department as unknown as DepartmentRecord;
}

// Ek hi naam ke do departments na hon. ignoreId edit karte waqt apna hi department skip karne ke liye hai
async function checkDepartmentNameIsFree(name: string, ignoreId: string | null): Promise<void> {
  const existingDepartment = await findDepartmentByName(name);
  if (existingDepartment && existingDepartment._id.toString() !== ignoreId) {
    throw new AppError("name: A department with this name already exists", 409);
  }
}

export async function createDepartment(input: DepartmentInput): Promise<DepartmentResponse> {
  await checkDepartmentNameIsFree(input.name, null);
  const department = await saveDepartment(input);
  return toDepartmentResponse(department.toObject() as unknown as DepartmentRecord, 0);
}

export async function updateDepartment(id: string, input: DepartmentInput): Promise<DepartmentResponse> {
  await getDepartmentOrFail(id);
  await checkDepartmentNameIsFree(input.name, id);

  const updatedDepartment = await updateDepartmentById(id, input);
  if (!updatedDepartment) {
    throw new AppError("Department not found", 404);
  }
  const employeeCount = await countEmployeesInDepartment(id);
  return toDepartmentResponse(updatedDepartment as unknown as DepartmentRecord, employeeCount);
}

// Jis department me employees hon use delete nahi kar sakte
export async function deleteDepartment(id: string): Promise<void> {
  await getDepartmentOrFail(id);

  const employeeCount = await countEmployeesInDepartment(id);
  if (employeeCount > 0) {
    throw new AppError("This department has " + employeeCount + " employee(s). Move them to another department first.", 409);
  }

  await deleteDepartmentById(id);
}
