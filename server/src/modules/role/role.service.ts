// Role ki business logic
// Note: role aur employee service ek doosre ko use karti hain (role ke employees ginne ke liye)
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { countEmployeesPerRole, countEmployeesWithRole } from "../employee/employee.service.js";
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from "./role.permissions.js";
import {
  createRole as saveRole,
  deleteRoleById,
  findAllRoles,
  findRoleById,
  findRoleByName,
  updateRoleById,
} from "./role.repository.js";
import { RoleInput, RoleRecord, RoleResponse } from "./role.types.js";

// Database wala role frontend ke format me badalta hai
function toRoleResponse(role: RoleRecord, employeeCount: number): RoleResponse {
  return {
    id: role._id.toString(),
    name: role.name,
    description: role.description,
    permissions: role.permissions,
    employeeCount: employeeCount,
  };
}

// Role form ko bataata hai ke kaunse pages aur kaunse kaam (view/create/edit/delete) hain
export function getPermissionOptions() {
  return { modules: PERMISSION_MODULES, actions: PERMISSION_ACTIONS };
}

export async function getAllRoles(): Promise<RoleResponse[]> {
  const roles = await findAllRoles();
  const countsByRole = await countEmployeesPerRole();

  const responses: RoleResponse[] = [];
  for (const role of roles) {
    const roleId = role._id.toString();
    const employeeCount = countsByRole[roleId] || 0;
    responses.push(toRoleResponse(role as unknown as RoleRecord, employeeCount));
  }
  return responses;
}

// Role dhoondta hai, na mile to 404 error. Employee service bhi isay istemal karti hai
export async function getRoleOrFail(id: string): Promise<RoleRecord> {
  if (!isValidObjectId(id)) {
    throw new AppError("Role not found", 404);
  }

  const role = await findRoleById(id);
  if (!role) {
    throw new AppError("Role not found", 404);
  }
  return role as unknown as RoleRecord;
}

// Ek hi naam ke do roles na hon. ignoreId edit karte waqt apna hi role skip karne ke liye hai
async function checkRoleNameIsFree(name: string, ignoreId: string | null): Promise<void> {
  const existingRole = await findRoleByName(name);
  if (existingRole && existingRole._id.toString() !== ignoreId) {
    throw new AppError("name: A role with this name already exists", 409);
  }
}

export async function createRole(input: RoleInput): Promise<RoleResponse> {
  await checkRoleNameIsFree(input.name, null);
  const role = await saveRole(input);
  return toRoleResponse(role.toObject() as unknown as RoleRecord, 0);
}

export async function updateRole(id: string, input: RoleInput): Promise<RoleResponse> {
  await getRoleOrFail(id);
  await checkRoleNameIsFree(input.name, id);

  const updatedRole = await updateRoleById(id, input);
  if (!updatedRole) {
    throw new AppError("Role not found", 404);
  }
  const employeeCount = await countEmployeesWithRole(id);
  return toRoleResponse(updatedRole as unknown as RoleRecord, employeeCount);
}

// Jis role par employees hon use delete nahi kar sakte
export async function deleteRole(id: string): Promise<void> {
  await getRoleOrFail(id);

  const employeeCount = await countEmployeesWithRole(id);
  if (employeeCount > 0) {
    throw new AppError("This role is assigned to " + employeeCount + " employee(s). Change their role first.", 409);
  }

  await deleteRoleById(id);
}
