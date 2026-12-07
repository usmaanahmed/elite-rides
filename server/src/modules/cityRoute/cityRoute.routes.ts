// City route module ke URLs
import { Router } from "express";
import { MAX_CITY_ROUTE_IMAGES, uploadCityRouteImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addCityRoute, editCityRoute, getCityRoutes, removeCityRoute } from "./cityRoute.controller.js";
import { createCityRouteSchema, updateCityRouteSchema } from "./cityRoute.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadCityRouteImages.array("images", MAX_CITY_ROUTE_IMAGES);

router.get("/", getCityRoutes);
router.post("/", uploadImages, validate(createCityRouteSchema), addCityRoute);
router.put("/:id", uploadImages, validate(updateCityRouteSchema), editCityRoute);
router.delete("/:id", removeCityRoute);

export default router;
