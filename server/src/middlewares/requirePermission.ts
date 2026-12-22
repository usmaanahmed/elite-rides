// Check karta hai ke login hua banda (admin ya employee) is page par yeh kaam kar sakta hai ya nahi.
// Kaam request ke method se pata chalta hai: GET = view, POST = create, PUT/PATCH = edit, DELETE = delete
// Istemal: app.use("/api/drivers", requireAdmin, requirePermission("drivers"), driverRoutes)
import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

function getActionFromMethod(method: string): string {
  if (method === "POST") {
    return "create";
  }
  if (method === "PUT" || method === "PATCH") {
    return "edit";
  }
  if (method === "DELETE") {
    return "delete";
  }
  return "view";
}

export function requirePermission(moduleKey: string) {
  return function (req: Request, res: Response, next: NextFunction) {
    const user = req.admin;
    if (!user) {
      next(new AppError("Please log in", 401));
      return;
    }

    // Asli admin ko sab kuch allowed hai
    if (user.isSuperAdmin) {
      next();
      return;
    }

    const neededPermission = moduleKey + "." + getActionFromMethod(req.method);
    if (user.permissions.includes(neededPermission)) {
      next();
      return;
    }

    next(new AppError("You do not have permission to do this", 403));
  };
}
