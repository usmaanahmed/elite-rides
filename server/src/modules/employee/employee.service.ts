// Employee ki business logic
// Note: employee, role aur department service ek doosre ko use karti hain (ginti aur check karne ke liye)
import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import path from "path";
import { employeeImagesFolder } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getAllDepartments, getDepartmentOrFail } from "../department/department.service.js";
import { getAllRoles, getRoleOrFail } from "../role/role.service.js";
import {
  countEmployeesByDepartmentId,
  countEmployeesByRoleId,
  countEmployeesGroupedByDepartment,
  countEmployeesGroupedByRole,
  createEmployee as saveEmployee,
  deleteEmployeeById,
  findAllEmployees,
  findEmployeeByEmail,
  findEmployeeById,
  updateEmployeeById,
} from "./employee.repository.js";
import {
  EmployeeCounts,
  EmployeeInput,
  EmployeeLoginDetails,
  EmployeeOption,
  EmployeeRecord,
  EmployeeResponse,
  EmployeeToSave,
} from "./employee.types.js";

const SALT_ROUNDS = 10;

// Database wala employee frontend ke format me badalta hai (passwordHash kabhi nahi bhejte)
function toEmployeeResponse(employee: EmployeeRecord): EmployeeResponse {
  let imageUrl: string | null = null;
  if (employee.imageFileName) {
    imageUrl = "/uploads/employees/" + employee.imageFileName;
  }

  return {
    id: employee._id.toString(),
    name: employee.name,
    email: employee.email,
    dateOfBirth: employee.dateOfBirth,
    imageUrl: imageUrl,
    role: { id: employee.role._id.toString(), name: employee.role.name },
    department: { id: employee.department._id.toString(), name: employee.department.name },
  };
}

// Disk se image delete karta hai (fileName khali ho to kuch nahi karta)
async function deleteImageFile(fileName: string | undefined): Promise<void> {
  if (fileName) {
    await deleteFile(path.join(employeeImagesFolder, fileName));
  }
}

// Ek employee dhoondta hai, na mile to 404 error
async function getEmployeeOrFail(id: string): Promise<EmployeeRecord> {
  if (!isValidObjectId(id)) {
    throw new AppError("Employee not found", 404);
  }

  const employee = await findEmployeeById(id);
  if (!employee) {
    throw new AppError("Employee not found", 404);
  }
  return employee as unknown as EmployeeRecord;
}

// Role aur department sahi hain? Email pehle kisi aur employee ke paas to nahi?
async function checkEmployeeInput(input: EmployeeInput, ignoreId: string | null): Promise<void> {
  await getRoleOrFail(input.roleId);
  await getDepartmentOrFail(input.departmentId);

  const existingEmployee = await findEmployeeByEmail(input.email.toLowerCase());
  if (existingEmployee && existingEmployee._id.toString() !== ignoreId) {
    throw new AppError("email: An employee with this email already exists", 409);
  }
}

export async function getAllEmployees(): Promise<EmployeeResponse[]> {
  const employees = await findAllEmployees();
  return employees.map((employee) => toEmployeeResponse(employee as unknown as EmployeeRecord));
}

// Employee form ke role dropdown ke liye (isay roles.view permission nahi chahiye)
export async function getRoleOptions(): Promise<EmployeeOption[]> {
  const roles = await getAllRoles();
  return roles.map((role) => ({ id: role.id, name: role.name }));
}

// Employee form ke department dropdown ke liye
export async function getDepartmentOptions(): Promise<EmployeeOption[]> {
  const departments = await getAllDepartments();
  return departments.map((department) => ({ id: department.id, name: department.name }));
}

// Naya employee banao. imageFileName wo image hai jo multer ne save kar di hai (ho sakta hai na ho)
export async function createEmployee(input: EmployeeInput, imageFileName?: string): Promise<EmployeeResponse> {
  try {
    await checkEmployeeInput(input, null);

    const passwordHash = await bcrypt.hash(input.password || "", SALT_ROUNDS);
    const employee = await saveEmployee({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: passwordHash,
      dateOfBirth: input.dateOfBirth || "",
      imageFileName: imageFileName || "",
      role: input.roleId,
      department: input.departmentId,
    });

    const savedEmployee = await getEmployeeOrFail(employee._id.toString());
    return toEmployeeResponse(savedEmployee);
  } catch (error) {
    // Employee save nahi hua to upload ho chuki image disk par bekaar na padi rahe
    await deleteImageFile(imageFileName);
    throw error;
  }
}

// Employee edit karo. Nayi image di ho (ya hatayi ho) to purani image delete kar do
export async function updateEmployee(id: string, input: EmployeeInput, newImageFileName?: string): Promise<EmployeeResponse> {
  try {
    const existingEmployee = await getEmployeeOrFail(id);
    await checkEmployeeInput(input, id);

    const dataToSave: EmployeeToSave = {
      name: input.name,
      email: input.email.toLowerCase(),
      dateOfBirth: input.dateOfBirth || "",
      role: input.roleId,
      department: input.departmentId,
    };

    // Password sirf tab badlo jab naya diya ho
    if (input.password) {
      dataToSave.passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    }

    // Image: nayi aayi to badlo, "hata do" kaha to khali kar do, warna purani rehne do
    if (newImageFileName) {
      dataToSave.imageFileName = newImageFileName;
    } else if (input.removeImage === "true") {
      dataToSave.imageFileName = "";
    }

    await updateEmployeeById(id, dataToSave);

    if (dataToSave.imageFileName !== undefined) {
      await deleteImageFile(existingEmployee.imageFileName);
    }

    const updatedEmployee = await getEmployeeOrFail(id);
    return toEmployeeResponse(updatedEmployee);
  } catch (error) {
    // Edit nahi hua to nayi upload ki hui image bekaar na padi rahe
    await deleteImageFile(newImageFileName);
    throw error;
  }
}

// Employee aur us ki image delete karo. Apne aap ko delete nahi kar sakte
export async function deleteEmployee(id: string, currentUserId: string): Promise<void> {
  if (id === currentUserId) {
    throw new AppError("You cannot delete your own account", 400);
  }

  const employee = await getEmployeeOrFail(id);
  await deleteEmployeeById(id);
  await deleteImageFile(employee.imageFileName);
}

// ---------- Role / department ki ginti (role aur department service use karti hain) ----------

export function countEmployeesWithRole(roleId: string): Promise<number> {
  return countEmployeesByRoleId(roleId);
}

export function countEmployeesInDepartment(departmentId: string): Promise<number> {
  return countEmployeesByDepartmentId(departmentId);
}

// Har role par kitne employees: { roleId: count }
export async function countEmployeesPerRole(): Promise<EmployeeCounts> {
  const groups = await countEmployeesGroupedByRole();
  const counts: EmployeeCounts = {};
  for (const group of groups) {
    counts[group._id.toString()] = group.count;
  }
  return counts;
}

// Har department me kitne employees: { departmentId: count }
export async function countEmployeesPerDepartment(): Promise<EmployeeCounts> {
  const groups = await countEmployeesGroupedByDepartment();
  const counts: EmployeeCounts = {};
  for (const group of groups) {
    counts[group._id.toString()] = group.count;
  }
  return counts;
}

// ---------- Login (auth service use karti hai) ----------

function toLoginDetails(employee: EmployeeRecord): EmployeeLoginDetails {
  return {
    id: employee._id.toString(),
    name: employee.name,
    email: employee.email,
    passwordHash: employee.passwordHash,
    roleName: employee.role.name,
    permissions: employee.role.permissions,
  };
}

// Email se employee dhoondta hai (login ke liye). Na mile to null
export async function findEmployeeForLogin(email: string): Promise<EmployeeLoginDetails | null> {
  const employee = await findEmployeeByEmail(email);
  if (!employee) {
    return null;
  }
  return toLoginDetails(employee as unknown as EmployeeRecord);
}

// Id se employee dhoondta hai (har request par taake role ki naye permissions foran lagu hon). Na mile to null
export async function findEmployeeForToken(id: string): Promise<EmployeeLoginDetails | null> {
  if (!isValidObjectId(id)) {
    return null;
  }
  const employee = await findEmployeeById(id);
  if (!employee) {
    return null;
  }
  return toLoginDetails(employee as unknown as EmployeeRecord);
}
