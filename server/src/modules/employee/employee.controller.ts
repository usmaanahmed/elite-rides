// Employee ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getDepartmentOptions,
  getRoleOptions,
  updateEmployee,
} from "./employee.service.js";

// GET /api/employees
export async function getEmployees(req: Request, res: Response) {
  const employees = await getAllEmployees();
  res.json(employees);
}

// GET /api/employees/role-options
export async function getRoles(req: Request, res: Response) {
  const roles = await getRoleOptions();
  res.json(roles);
}

// GET /api/employees/department-options
export async function getDepartments(req: Request, res: Response) {
  const departments = await getDepartmentOptions();
  res.json(departments);
}

// POST /api/employees (form data + image optional)
export async function addEmployee(req: Request, res: Response) {
  const employee = await createEmployee(req.body, req.file?.filename);
  res.status(201).json(employee);
}

// PUT /api/employees/:id (form data, nayi image optional)
export async function editEmployee(req: Request<{ id: string }>, res: Response) {
  const employee = await updateEmployee(req.params.id, req.body, req.file?.filename);
  res.json(employee);
}

// DELETE /api/employees/:id
export async function removeEmployee(req: Request<{ id: string }>, res: Response) {
  const currentUserId = req.admin ? req.admin.id : "";
  await deleteEmployee(req.params.id, currentUserId);
  res.json({ message: "Employee deleted" });
}
