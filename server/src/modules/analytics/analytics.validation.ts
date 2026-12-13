// Website se aane wale analytics data ko check karne wali Zod rules
import { z } from "zod";

// Random id: sirf letters, numbers aur "-"
const randomIdSchema = z
  .string()
  .trim()
  .min(8, "Id is too short")
  .max(64, "Id is too long")
  .regex(/^[a-zA-Z0-9-]+$/, "Id has invalid characters");

export const pageViewSchema = z.object({
  tabId: randomIdSchema,
  visitorId: randomIdSchema,
  path: z.string().trim().min(1).max(300, "Path is too long").startsWith("/", "Path must start with /"),
  title: z.string().trim().max(300, "Title is too long").default(""),
});

export const heartbeatSchema = pageViewSchema.extend({
  isActive: z.boolean(),
});
