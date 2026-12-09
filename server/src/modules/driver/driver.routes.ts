// Driver module ke admin URLs (website wala POST publicBooking.routes.ts me hai)
import { Router } from "express";
import { getDriverDocument, getDrivers, removeDriver } from "./driver.controller.js";

const router = Router();

router.get("/", getDrivers);
router.delete("/:id", removeDriver);
router.get("/:id/documents/:documentKey", getDriverDocument);

export default router;
