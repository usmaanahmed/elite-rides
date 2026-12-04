// Port route ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  createPortRoute,
  deletePortRoute,
  getAllPortRoutes,
  updatePortRoute,
} from "./portRoute.service.js";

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

// GET /api/port-routes
export async function getPortRoutes(req: Request, res: Response) {
  const routes = await getAllPortRoutes();
  res.json(routes);
}

// POST /api/port-routes (form data + images)
export async function addPortRoute(req: Request, res: Response) {
  const route = await createPortRoute(req.body, getUploadedFileNames(req));
  res.status(201).json(route);
}

// PUT /api/port-routes/:id (form data, nayi images optional)
export async function editPortRoute(req: Request<{ id: string }>, res: Response) {
  const route = await updatePortRoute(req.params.id, req.body, getUploadedFileNames(req));
  res.json(route);
}

// DELETE /api/port-routes/:id
export async function removePortRoute(req: Request<{ id: string }>, res: Response) {
  await deletePortRoute(req.params.id);
  res.json({ message: "Route deleted" });
}
