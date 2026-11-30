// Privacy Policy ke input ko check karne wali Zod rules
import { z } from "zod";

const privacyPolicySectionSchema = z.object({
  heading: z.string().trim().min(2, "Heading must be at least 2 characters").max(150, "Heading must be 150 characters or fewer"),
  content: z.string().max(100000, "Content is too long"),
});

export const privacyPolicySchema = z.object({
  sections: z.array(privacyPolicySectionSchema).max(50, "At most 50 sections are allowed"),
});
