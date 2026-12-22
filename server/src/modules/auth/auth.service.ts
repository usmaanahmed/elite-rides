// Login ki business logic (password check karna, token banana)
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";
import { findAdminByEmail, findAdminById } from "../admin/admin.repository.js";
import { AdminRecord } from "../admin/admin.types.js";
import { findEmployeeForLogin, findEmployeeForToken } from "../employee/employee.service.js";
import { EmployeeLoginDetails } from "../employee/employee.types.js";
import { AuthenticatedAdmin, LoginInput, LoginResult } from "./auth.types.js";

const TOKEN_EXPIRY = "7d";

// Token ke andar jo likha hota hai: admin ho to adminId, employee ho to employeeId
interface TokenPayload {
  adminId?: string;
  employeeId?: string;
}

// Admin ko frontend ke format me badalta hai (passwordHash kabhi nahi bhejta)
function toAuthenticatedAdmin(admin: AdminRecord): AuthenticatedAdmin {
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    isSuperAdmin: true,
    roleName: "Super Admin",
    permissions: [],
  };
}

// Employee ko frontend ke format me badalta hai (passwordHash kabhi nahi bhejta)
function toAuthenticatedEmployee(employee: EmployeeLoginDetails): AuthenticatedAdmin {
  return {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    isSuperAdmin: false,
    roleName: employee.roleName,
    permissions: employee.permissions,
  };
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const email = input.email.toLowerCase();

  // Pehle admin me dhoondo, na mile to employees me
  const admin = await findAdminByEmail(email);
  if (admin) {
    return loginAdmin(admin as unknown as AdminRecord, input.password);
  }

  const employee = await findEmployeeForLogin(email);
  if (employee) {
    return loginEmployee(employee, input.password);
  }

  // Email na milna aur password galat hona, dono par same message,
  // taake koi yeh na pata kar sake ke email registered hai ya nahi
  throw new AppError("Invalid email or password", 401);
}

async function loginAdmin(admin: AdminRecord, password: string): Promise<LoginResult> {
  const isPasswordCorrect = await bcrypt.compare(password, admin.passwordHash);
  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  const authenticatedAdmin = toAuthenticatedAdmin(admin);
  const token = jwt.sign({ adminId: authenticatedAdmin.id }, env.jwtSecret, { expiresIn: TOKEN_EXPIRY });
  return { token, admin: authenticatedAdmin };
}

async function loginEmployee(employee: EmployeeLoginDetails, password: string): Promise<LoginResult> {
  const isPasswordCorrect = await bcrypt.compare(password, employee.passwordHash);
  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  const authenticatedEmployee = toAuthenticatedEmployee(employee);
  const token = jwt.sign({ employeeId: employee.id }, env.jwtSecret, { expiresIn: TOKEN_EXPIRY });
  return { token, admin: authenticatedEmployee };
}

// Login token se admin ya employee nikalta hai (requireAdmin middleware is ko use karta hai).
// Employee ki permissions har baar database se aati hain, is liye role badalte hi foran lagu ho jati hain
export async function getAdminFromToken(token: string): Promise<AuthenticatedAdmin> {
  let payload: TokenPayload;

  try {
    payload = jwt.verify(token, env.jwtSecret) as TokenPayload;
  } catch {
    throw new AppError("Please log in again", 401);
  }

  if (payload.adminId) {
    const admin = await findAdminById(payload.adminId);
    if (admin) {
      return toAuthenticatedAdmin(admin as unknown as AdminRecord);
    }
  }

  if (payload.employeeId) {
    const employee = await findEmployeeForToken(payload.employeeId);
    if (employee) {
      return toAuthenticatedEmployee(employee);
    }
  }

  throw new AppError("Please log in again", 401);
}
