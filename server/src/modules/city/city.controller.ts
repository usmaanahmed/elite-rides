// City ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createCity, deleteCity, getAllCities, reorderCities, updateCity } from "./city.service.js";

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

// GET /api/cities
export async function getCities(req: Request, res: Response) {
  const cities = await getAllCities();
  res.json(cities);
}

// POST /api/cities (form data + images)
export async function addCity(req: Request, res: Response) {
  const city = await createCity(req.body, getUploadedFileNames(req));
  res.status(201).json(city);
}

// PUT /api/cities/:id (form data, nayi images optional)
export async function editCity(req: Request<{ id: string }>, res: Response) {
  const city = await updateCity(req.params.id, req.body, getUploadedFileNames(req));
  res.json(city);
}

// DELETE /api/cities/:id
export async function removeCity(req: Request<{ id: string }>, res: Response) {
  await deleteCity(req.params.id);
  res.json({ message: "City deleted" });
}

// PUT /api/cities/reorder (drag karke nayi tarteeb)
export async function changeCityOrder(req: Request, res: Response) {
  await reorderCities(req.body.cityIds);
  res.json({ message: "City order saved" });
}
