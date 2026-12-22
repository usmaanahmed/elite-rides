// Department ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createDepartment, deleteDepartment, getAllDepartments, updateDepartment } from "./department.service.js";

// GET /api/departments
export async function getDepartments(req: Request, res: Response) {
  const departments = await getAllDepartments();
  res.json(departments);
}

// POST /api/departments
export async function addDepartment(req: Request, res: Response) {
  const department = await createDepartment(req.body);
  res.status(201).json(department);
}

// PUT /api/departments/:id
export async function editDepartment(req: Request<{ id: string }>, res: Response) {
  const department = await updateDepartment(req.params.id, req.body);
  res.json(department);
}

// DELETE /api/departments/:id
export async function removeDepartment(req: Request<{ id: string }>, res: Response) {
  await deleteDepartment(req.params.id);
  res.json({ message: "Department deleted" });
}
