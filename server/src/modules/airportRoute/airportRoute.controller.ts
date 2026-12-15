// Airport route ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  createAirportRoute,
  deleteAirportRoute,
  getRoutesPageOfAirport,
  reorderAirportRoutes,
  updateAirportRoute,
} from "./airportRoute.service.js";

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

// GET /api/airport-routes?airportId=...&page=1&limit=5 (ek airport ki routes ka ek page)
export async function getAirportRoutes(req: Request, res: Response) {
  const airportId = String(req.query.airportId ?? "");
  const routesPage = await getRoutesPageOfAirport(airportId, req.query.page, req.query.limit);
  res.json(routesPage);
}

// POST /api/airport-routes (form data + images)
export async function addAirportRoute(req: Request, res: Response) {
  const route = await createAirportRoute(req.body, getUploadedFileNames(req));
  res.status(201).json(route);
}

// PUT /api/airport-routes/:id (form data, nayi images optional)
export async function editAirportRoute(req: Request<{ id: string }>, res: Response) {
  const route = await updateAirportRoute(req.params.id, req.body, getUploadedFileNames(req));
  res.json(route);
}

// DELETE /api/airport-routes/:id
export async function removeAirportRoute(req: Request<{ id: string }>, res: Response) {
  await deleteAirportRoute(req.params.id);
  res.json({ message: "Route deleted" });
}

// PUT /api/airport-routes/reorder (ek airport ki routes ki nayi tarteeb)
export async function reorderRoutes(req: Request, res: Response) {
  await reorderAirportRoutes(req.body);
  res.json({ message: "Routes reordered" });
}
