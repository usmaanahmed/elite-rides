// City route ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  createCityRoute,
  deleteCityRoute,
  getRoutesPageOfCity,
  reorderCityRoutes,
  updateCityRoute,
} from "./cityRoute.service.js";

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

// GET /api/city-routes?cityId=...&page=1&limit=5 (ek city ki routes ka ek page)
export async function getCityRoutes(req: Request, res: Response) {
  const cityId = String(req.query.cityId ?? "");
  const routesPage = await getRoutesPageOfCity(cityId, req.query.page, req.query.limit);
  res.json(routesPage);
}

// POST /api/city-routes (form data + images)
export async function addCityRoute(req: Request, res: Response) {
  const route = await createCityRoute(req.body, getUploadedFileNames(req));
  res.status(201).json(route);
}

// PUT /api/city-routes/:id (form data, nayi images optional)
export async function editCityRoute(req: Request<{ id: string }>, res: Response) {
  const route = await updateCityRoute(req.params.id, req.body, getUploadedFileNames(req));
  res.json(route);
}

// DELETE /api/city-routes/:id
export async function removeCityRoute(req: Request<{ id: string }>, res: Response) {
  await deleteCityRoute(req.params.id);
  res.json({ message: "Route deleted" });
}

// PUT /api/city-routes/reorder (ek city ki routes ki nayi tarteeb)
export async function reorderRoutes(req: Request, res: Response) {
  await reorderCityRoutes(req.body);
  res.json({ message: "Routes reordered" });
}
