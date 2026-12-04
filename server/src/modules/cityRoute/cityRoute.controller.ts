// City route ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createCityRoute, deleteCityRoute, getAllCityRoutes, updateCityRoute } from "./cityRoute.service.js";

// GET /api/city-routes
export async function getCityRoutes(req: Request, res: Response) {
  const routes = await getAllCityRoutes();
  res.json(routes);
}

// POST /api/city-routes
export async function addCityRoute(req: Request, res: Response) {
  const route = await createCityRoute(req.body);
  res.status(201).json(route);
}

// PUT /api/city-routes/:id
export async function editCityRoute(req: Request<{ id: string }>, res: Response) {
  const route = await updateCityRoute(req.params.id, req.body);
  res.json(route);
}

// DELETE /api/city-routes/:id
export async function removeCityRoute(req: Request<{ id: string }>, res: Response) {
  await deleteCityRoute(req.params.id);
  res.json({ message: "Route deleted" });
}
