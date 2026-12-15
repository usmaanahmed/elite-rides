// Station route module ke URLs
import { Router } from "express";
import { MAX_STATION_ROUTE_IMAGES, uploadStationRouteImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addStationRoute, editStationRoute, getStationRoutes, removeStationRoute, reorderRoutes } from "./stationRoute.controller.js";
import { createStationRouteSchema, reorderStationRoutesSchema, updateStationRouteSchema } from "./stationRoute.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadStationRouteImages.array("images", MAX_STATION_ROUTE_IMAGES);

router.get("/", getStationRoutes);
router.post("/", uploadImages, validate(createStationRouteSchema), addStationRoute);
// "/reorder" ko "/:id" se pehle rakho, warna "reorder" ko id samajh liya jayega
router.put("/reorder", validate(reorderStationRoutesSchema), reorderRoutes);
router.put("/:id", uploadImages, validate(updateStationRouteSchema), editStationRoute);
router.delete("/:id", removeStationRoute);

export default router;
