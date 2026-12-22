// Employee ke input ko check karne wali Zod rules
import { z } from "zod";

// "YYYY-MM-DD" format ho aur aaj se aage ki tareekh na ho. Khali bhi chalega
function isValidDateOfBirth(value: string): boolean {
  if (value === "") {
    return true;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const today = new Date().toISOString().slice(0, 10);
  return value <= today && value >= "1900-01-01";
}

const nameRule = z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be 100 characters or fewer");
const emailRule = z.string().trim().min(1, "Enter the email").email("Enter a valid email");
const dateOfBirthRule = z.string().trim().refine(isValidDateOfBirth, "Enter a valid date of birth").optional();
const roleRule = z.string().trim().min(1, "Choose a role");
const departmentRule = z.string().trim().min(1, "Choose a department");
const removeImageRule = z.enum(["true", "false"]).optional();

// Naya employee: password zaroori hai
export const createEmployeeSchema = z.object({
  name: nameRule,
  email: emailRule,
  password: z.string().min(8, "Password must be at least 8 characters").max(100, "Password must be 100 characters or fewer"),
  dateOfBirth: dateOfBirthRule,
  roleId: roleRule,
  departmentId: departmentRule,
  removeImage: removeImageRule,
});

// Edit: password khali chhor do to purana password rehta hai
export const updateEmployeeSchema = z.object({
  name: nameRule,
  email: emailRule,
  password: z
    .string()
    .refine((value) => value === "" || (value.length >= 8 && value.length <= 100), "Password must be 8 to 100 characters")
    .optional(),
  dateOfBirth: dateOfBirthRule,
  roleId: roleRule,
  departmentId: departmentRule,
  removeImage: removeImageRule,
});
