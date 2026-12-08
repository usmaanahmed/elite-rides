// Supplier module ke admin URLs (website wala POST publicBooking.routes.ts me hai)
import { Router } from "express";
import { getSuppliers } from "./supplier.controller.js";

const router = Router();

router.get("/", getSuppliers);

export default router;
