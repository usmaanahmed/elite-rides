// Port route module ke URLs
import { Router } from "express";
import { MAX_PORT_ROUTE_IMAGES, uploadPortRouteImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addPortRoute, editPortRoute, getPortRoutes, removePortRoute } from "./portRoute.controller.js";
import { createPortRouteSchema, updatePortRouteSchema } from "./portRoute.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadPortRouteImages.array("images", MAX_PORT_ROUTE_IMAGES);

router.get("/", getPortRoutes);
router.post("/", uploadImages, validate(createPortRouteSchema), addPortRoute);
router.put("/:id", uploadImages, validate(updatePortRouteSchema), editPortRoute);
router.delete("/:id", removePortRoute);

export default router;
