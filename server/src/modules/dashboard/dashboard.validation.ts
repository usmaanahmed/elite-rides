// Dashboard ke URL (?range=30d) ki Zod rule
import { z } from "zod";

export const dashboardQuerySchema = z.object({
  range: z.enum(["7d", "30d", "90d", "12m"]).default("30d"),
});
