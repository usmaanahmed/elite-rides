// City route module ke URLs
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { addCityRoute, editCityRoute, getCityRoutes, removeCityRoute } from "./cityRoute.controller.js";
import { cityRouteSchema } from "./cityRoute.validation.js";

const router = Router();

router.get("/", getCityRoutes);
router.post("/", validate(cityRouteSchema), addCityRoute);
router.put("/:id", validate(cityRouteSchema), editCityRoute);
router.delete("/:id", removeCityRoute);

export default router;
