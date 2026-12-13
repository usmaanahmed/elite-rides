// Dashboard ka request lo, service se data banwao, response bhejo
import { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { getDashboard } from "./dashboard.service.js";
import { dashboardQuerySchema } from "./dashboard.validation.js";

// GET /api/dashboard?range=30d   (range: 7d, 30d, 90d ya 12m)
export async function getDashboardData(req: Request, res: Response) {
  const parsed = dashboardQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, 400);
  }

  const dashboard = await getDashboard(parsed.data.range);
  res.json(dashboard);
}
