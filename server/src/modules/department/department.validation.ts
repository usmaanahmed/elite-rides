// Department ke input ko check karne wali Zod rules
import { z } from "zod";

export const departmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Department name must be at least 2 characters")
    .max(50, "Department name must be 50 characters or fewer"),
  description: z.string().trim().max(200, "Description must be 200 characters or fewer").default(""),
});
