// Supplier ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createSupplierRegistration, deleteSupplier, getAllSuppliers, updateSupplierStatus } from "./supplier.service.js";

// GET /api/suppliers (admin)
export async function getSuppliers(req: Request, res: Response) {
  const suppliers = await getAllSuppliers();
  res.json(suppliers);
}

// PATCH /api/suppliers/:id/status (admin) - block / unblock
export async function changeSupplierStatus(req: Request<{ id: string }>, res: Response) {
  const supplier = await updateSupplierStatus(req.params.id, req.body.status);
  res.json(supplier);
}

// DELETE /api/suppliers/:id (admin)
export async function removeSupplier(req: Request<{ id: string }>, res: Response) {
  await deleteSupplier(req.params.id);
  res.json({ message: "Supplier deleted" });
}

// POST /api/public/suppliers (website ka "Register as a supplier" form)
export async function addSupplier(req: Request, res: Response) {
  const supplier = await createSupplierRegistration(req.body);
  res.status(201).json(supplier);
}
