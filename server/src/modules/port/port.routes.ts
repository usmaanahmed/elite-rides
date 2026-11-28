// Port module ke URLs
import { Router } from "express";
import { MAX_PORT_IMAGES, uploadPortImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addPort, editPort, getPorts, removePort } from "./port.controller.js";
import { createPortSchema, updatePortSchema } from "./port.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadPortImages.array("images", MAX_PORT_IMAGES);

router.get("/", getPorts);
router.post("/", uploadImages, validate(createPortSchema), addPort);
router.put("/:id", uploadImages, validate(updatePortSchema), editPort);
router.delete("/:id", removePort);

export default router;
