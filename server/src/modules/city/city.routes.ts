// City module ke URLs
import { Router } from "express";
import { MAX_CITY_IMAGES, uploadCityImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addCity, editCity, getCities, removeCity } from "./city.controller.js";
import { createCitySchema, updateCitySchema } from "./city.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadCityImages.array("images", MAX_CITY_IMAGES);

router.get("/", getCities);
router.post("/", uploadImages, validate(createCitySchema), addCity);
router.put("/:id", uploadImages, validate(updateCitySchema), editCity);
router.delete("/:id", removeCity);

export default router;
