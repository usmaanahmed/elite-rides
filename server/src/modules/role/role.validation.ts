// Role ke input ko check karne wali Zod rules
import { z } from "zod";
import { getAllPermissionKeys } from "./role.permissions.js";

const allowedPermissions = getAllPermissionKeys();

export const roleSchema = z.object({
  name: z.string().trim().min(2, "Role name must be at least 2 characters").max(50, "Role name must be 50 characters or fewer"),
  description: z.string().trim().max(200, "Description must be 200 characters or fewer").default(""),
  // Sirf wohi permissions allow hain jo humari list me hain
  permissions: z
    .array(z.string())
    .refine((list) => list.every((permission) => allowedPermissions.includes(permission)), "Unknown permission selected"),
});
