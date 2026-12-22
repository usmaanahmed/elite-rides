// Employee module ke URLs
import { Router } from "express";
import { uploadEmployeeImage } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import {
  addEmployee,
  editEmployee,
  getDepartments,
  getEmployees,
  getRoles,
  removeEmployee,
} from "./employee.controller.js";
import { createEmployeeSchema, updateEmployeeSchema } from "./employee.validation.js";

const router = Router();

// Image "image" naam se aati hai (pehle upload, phir baqi fields ki validation)
const uploadImage = uploadEmployeeImage.single("image");

router.get("/", getEmployees);
router.get("/role-options", getRoles);
router.get("/department-options", getDepartments);
router.post("/", uploadImage, validate(createEmployeeSchema), addEmployee);
router.put("/:id", uploadImage, validate(updateEmployeeSchema), editEmployee);
router.delete("/:id", removeEmployee);

export default router;
