// Partner ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { createPartner, deletePartner, getAllPartners, updatePartner } from "./partner.service.js";

// GET /api/partners
export async function getPartners(req: Request, res: Response) {
  const partners = await getAllPartners();
  res.json(partners);
}

// POST /api/partners (form data + logo)
export async function addPartner(req: Request, res: Response) {
  if (!req.file) {
    throw new AppError("logo: Choose the partner logo", 400);
  }

  const partner = await createPartner(req.body, req.file.filename);
  res.status(201).json(partner);
}

// PUT /api/partners/:id (form data, nayi logo optional)
export async function editPartner(req: Request<{ id: string }>, res: Response) {
  const partner = await updatePartner(req.params.id, req.body, req.file?.filename);
  res.json(partner);
}

// DELETE /api/partners/:id
export async function removePartner(req: Request<{ id: string }>, res: Response) {
  await deletePartner(req.params.id);
  res.json({ message: "Partner deleted" });
}
