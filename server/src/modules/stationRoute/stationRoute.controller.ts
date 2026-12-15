// Station route ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  createStationRoute,
  deleteStationRoute,
  getRoutesPageOfStation,
  reorderStationRoutes,
  updateStationRoute,
} from "./stationRoute.service.js";

// Multer ki save ki hui files ke sirf naam nikalta hai
function getUploadedFileNames(req: Request): string[] {
  const fileNames: string[] = [];
  if (Array.isArray(req.files)) {
    for (const file of req.files) {
      fileNames.push(file.filename);
    }
  }
  return fileNames;
}

// GET /api/station-routes?stationId=...&page=1&limit=5 (ek station ki routes ka ek page)
export async function getStationRoutes(req: Request, res: Response) {
  const stationId = String(req.query.stationId ?? "");
  const routesPage = await getRoutesPageOfStation(stationId, req.query.page, req.query.limit);
  res.json(routesPage);
}

// POST /api/station-routes (form data + images)
export async function addStationRoute(req: Request, res: Response) {
  const route = await createStationRoute(req.body, getUploadedFileNames(req));
  res.status(201).json(route);
}

// PUT /api/station-routes/:id (form data, nayi images optional)
export async function editStationRoute(req: Request<{ id: string }>, res: Response) {
  const route = await updateStationRoute(req.params.id, req.body, getUploadedFileNames(req));
  res.json(route);
}

// DELETE /api/station-routes/:id
export async function removeStationRoute(req: Request<{ id: string }>, res: Response) {
  await deleteStationRoute(req.params.id);
  res.json({ message: "Route deleted" });
}

// PUT /api/station-routes/reorder (ek station ki routes ki nayi tarteeb)
export async function reorderRoutes(req: Request, res: Response) {
  await reorderStationRoutes(req.body);
  res.json({ message: "Routes reordered" });
}
