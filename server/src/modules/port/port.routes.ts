// Port module ke URLs
import { Router } from "express";
import { MAX_PORT_IMAGES, uploadPortImages } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addPort, changePortOrder, editPort, getPorts, removePort } from "./port.controller.js";
import { createPortSchema, reorderPortsSchema, updatePortSchema } from "./port.validation.js";

const router = Router();

// Form ki images "images" naam se aati hain (pehle upload, phir baqi fields ki validation)
const uploadImages = uploadPortImages.array("images", MAX_PORT_IMAGES);

router.get("/", getPorts);
router.post("/", uploadImages, validate(createPortSchema), addPort);
// "/reorder" ko "/:id" se PEHLE rakho, warna "reorder" ko id samajh liya jayega
router.put("/reorder", validate(reorderPortsSchema), changePortOrder);
router.put("/:id", uploadImages, validate(updatePortSchema), editPort);
router.delete("/:id", removePort);

export default router;
