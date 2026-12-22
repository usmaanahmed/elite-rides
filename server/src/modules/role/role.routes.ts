// Role module ke URLs
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { addRole, editRole, getOptions, getRoles, removeRole } from "./role.controller.js";
import { roleSchema } from "./role.validation.js";

const router = Router();

router.get("/", getRoles);
router.get("/permission-options", getOptions);
router.post("/", validate(roleSchema), addRole);
router.put("/:id", validate(roleSchema), editRole);
router.delete("/:id", removeRole);

export default router;
