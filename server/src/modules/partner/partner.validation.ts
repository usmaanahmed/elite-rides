// Partner ke input ko check karne wali Zod rules
import { z } from "zod";

// Add aur edit dono me sirf naam aata hai (logo alag file ke taur par aata hai)
export const partnerSchema = z.object({
  name: z.string().trim().min(2, "Partner name must be at least 2 characters").max(100, "Partner name must be 100 characters or fewer"),
});
