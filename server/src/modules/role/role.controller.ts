// Role ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { createRole, deleteRole, getAllRoles, getPermissionOptions, updateRole } from "./role.service.js";

// GET /api/roles
export async function getRoles(req: Request, res: Response) {
  const roles = await getAllRoles();
  res.json(roles);
}

// GET /api/roles/permission-options
export function getOptions(req: Request, res: Response) {
  res.json(getPermissionOptions());
}

// POST /api/roles
export async function addRole(req: Request, res: Response) {
  const role = await createRole(req.body);
  res.status(201).json(role);
}

// PUT /api/roles/:id
export async function editRole(req: Request<{ id: string }>, res: Response) {
  const role = await updateRole(req.params.id, req.body);
  res.json(role);
}

// DELETE /api/roles/:id
export async function removeRole(req: Request<{ id: string }>, res: Response) {
  await deleteRole(req.params.id);
  res.json({ message: "Role deleted" });
}
