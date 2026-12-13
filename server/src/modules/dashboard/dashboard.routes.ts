// Dashboard module ka URL (login ke peeche, app.ts me requireAdmin laga hai)
import { Router } from "express";
import { getDashboardData } from "./dashboard.controller.js";

const router = Router();

router.get("/", getDashboardData);

export default router;
