// Supplier module ke admin URLs (website wala POST publicBooking.routes.ts me hai)
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { changeSupplierStatus, getSuppliers, removeSupplier } from "./supplier.controller.js";
import { updateSupplierStatusSchema } from "./supplier.validation.js";

const router = Router();

router.get("/", getSuppliers);
router.patch("/:id/status", validate(updateSupplierStatusSchema), changeSupplierStatus);
router.delete("/:id", removeSupplier);

export default router;
