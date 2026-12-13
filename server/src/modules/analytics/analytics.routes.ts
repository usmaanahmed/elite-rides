// Analytics ke admin URLs (login ke peeche). Website wale URLs publicBooking.routes.ts me hain
import { Router } from "express";
import { getLiveVisitors, getSummary } from "./analytics.controller.js";

const router = Router();

router.get("/live", getLiveVisitors);
router.get("/summary", getSummary);

export default router;
