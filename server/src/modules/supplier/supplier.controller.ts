// Supplier ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createSupplierRegistration, getAllSuppliers } from "./supplier.service.js";

// GET /api/suppliers (admin)
export async function getSuppliers(req: Request, res: Response) {
  const suppliers = await getAllSuppliers();
  res.json(suppliers);
}

// POST /api/public/suppliers (website ka "Register as a supplier" form)
export async function addSupplier(req: Request, res: Response) {
  const supplier = await createSupplierRegistration(req.body);
  res.status(201).json(supplier);
}
