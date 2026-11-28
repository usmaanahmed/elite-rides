// Port ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createPort, deletePort, getAllPorts, updatePort } from "./port.service.js";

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

// GET /api/ports
export async function getPorts(req: Request, res: Response) {
  const ports = await getAllPorts();
  res.json(ports);
}

// POST /api/ports (form data + images)
export async function addPort(req: Request, res: Response) {
  const port = await createPort(req.body, getUploadedFileNames(req));
  res.status(201).json(port);
}

// PUT /api/ports/:id (form data, nayi images optional)
export async function editPort(req: Request<{ id: string }>, res: Response) {
  const port = await updatePort(req.params.id, req.body, getUploadedFileNames(req));
  res.json(port);
}

// DELETE /api/ports/:id
export async function removePort(req: Request<{ id: string }>, res: Response) {
  await deletePort(req.params.id);
  res.json({ message: "Port deleted" });
}
