// Analytics ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { getLiveStats, getTrafficSummary, recordHeartbeat, recordLeave, recordPageView } from "./analytics.service.js";

// POST /api/public/presence/page (website)
export async function addPageView(req: Request, res: Response) {
  await recordPageView(req.body, req.get("user-agent") || "");
  res.status(204).end();
}

// POST /api/public/presence/ping (website, har 15 second)
export function addHeartbeat(req: Request, res: Response) {
  recordHeartbeat(req.body, req.get("user-agent") || "");
  res.status(204).end();
}

// POST /api/public/presence/leave/:tabId (website, tab band hone par)
export function removeLiveVisitor(req: Request<{ tabId: string }>, res: Response) {
  recordLeave(req.params.tabId);
  res.status(204).end();
}

// GET /api/analytics/live (admin)
export function getLiveVisitors(req: Request, res: Response) {
  res.json(getLiveStats());
}

// GET /api/analytics/summary (admin)
export async function getSummary(req: Request, res: Response) {
  const summary = await getTrafficSummary();
  res.json(summary);
}
