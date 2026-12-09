// Driver ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import path from "path";
import { deleteFile } from "../../utils/deleteFile.js";
import { createDriverApplication, deleteDriver, getAllDrivers, getDriverDocumentPath } from "./driver.service.js";
import { DRIVER_DOCUMENT_KEYS, DriverDocumentFiles } from "./driver.types.js";

// GET /api/drivers (admin)
export async function getDrivers(req: Request, res: Response) {
  const drivers = await getAllDrivers();
  res.json(drivers);
}

// GET /api/drivers/:id/documents/:documentKey (admin) - document ki file kholta hai
export async function getDriverDocument(req: Request<{ id: string; documentKey: string }>, res: Response) {
  const filePath = await getDriverDocumentPath(req.params.id, req.params.documentKey);
  res.sendFile(filePath);
}

// DELETE /api/drivers/:id (admin) - driver aur us ke documents delete karta hai
export async function removeDriver(req: Request<{ id: string }>, res: Response) {
  await deleteDriver(req.params.id);
  res.json({ message: "Driver deleted" });
}

// Multer ki uploaded files se { licenceFront: "file-name.jpg", ... } banata hai
function readDocumentFileNames(req: Request): DriverDocumentFiles {
  const fileNames: DriverDocumentFiles = {};
  if (req.files && !Array.isArray(req.files)) {
    for (const key of DRIVER_DOCUMENT_KEYS) {
      const filesOfField = req.files[key];
      if (filesOfField && filesOfField.length > 0) {
        fileNames[key] = filesOfField[0].filename;
      }
    }
  }
  return fileNames;
}

// Application save na ho to uploaded saari files disk se hata deta hai
async function deleteUploadedFiles(req: Request): Promise<void> {
  if (req.files && !Array.isArray(req.files)) {
    for (const fieldFiles of Object.values(req.files)) {
      for (const file of fieldFiles) {
        await deleteFile(path.resolve(file.path));
      }
    }
  }
}

// POST /api/public/drivers (website ka "Drive with us" form)
export async function addDriver(req: Request, res: Response) {
  try {
    const driver = await createDriverApplication(req.body, readDocumentFileNames(req));
    res.status(201).json(driver);
  } catch (error) {
    await deleteUploadedFiles(req);
    throw error;
  }
}
