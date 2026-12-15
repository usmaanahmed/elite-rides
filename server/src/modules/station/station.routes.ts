// Station module ke URLs
import { Router } from "express";
import { MAX_STATION_IMAGES, uploadStationImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addStation, changeStationOrder, editStation, getStations, removeStation } from "./station.controller.js";
import { createStationSchema, reorderStationsSchema, updateStationSchema } from "./station.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadStationImages.array("images", MAX_STATION_IMAGES);

router.get("/", getStations);
router.post("/", uploadImages, validate(createStationSchema), addStation);
// "/reorder" ko "/:id" se PEHLE rakho, warna "reorder" ko id samajh liya jayega
router.put("/reorder", validate(reorderStationsSchema), changeStationOrder);
router.put("/:id", uploadImages, validate(updateStationSchema), editStation);
router.delete("/:id", removeStation);

export default router;
