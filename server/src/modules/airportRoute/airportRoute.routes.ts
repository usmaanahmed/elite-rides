// Airport route module ke URLs
import { Router } from "express";
import { MAX_AIRPORT_ROUTE_IMAGES, uploadAirportRouteImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addAirportRoute, editAirportRoute, getAirportRoutes, removeAirportRoute, reorderRoutes } from "./airportRoute.controller.js";
import { createAirportRouteSchema, reorderAirportRoutesSchema, updateAirportRouteSchema } from "./airportRoute.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadAirportRouteImages.array("images", MAX_AIRPORT_ROUTE_IMAGES);

router.get("/", getAirportRoutes);
router.post("/", uploadImages, validate(createAirportRouteSchema), addAirportRoute);
// "/reorder" ko "/:id" se pehle rakho, warna "reorder" ko id samajh liya jayega
router.put("/reorder", validate(reorderAirportRoutesSchema), reorderRoutes);
router.put("/:id", uploadImages, validate(updateAirportRouteSchema), editAirportRoute);
router.delete("/:id", removeAirportRoute);

export default router;
