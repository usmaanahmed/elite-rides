// Department module ke URLs
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { addDepartment, editDepartment, getDepartments, removeDepartment } from "./department.controller.js";
import { departmentSchema } from "./department.validation.js";

const router = Router();

router.get("/", getDepartments);
router.post("/", validate(departmentSchema), addDepartment);
router.put("/:id", validate(departmentSchema), editDepartment);
router.delete("/:id", removeDepartment);

export default router;
