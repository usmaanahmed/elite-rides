// Station route ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  createStationRoute,
  deleteStationRoute,
  getAllStationRoutes,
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

// GET /api/station-routes
export async function getStationRoutes(req: Request, res: Response) {
  const routes = await getAllStationRoutes();
  res.json(routes);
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
