// Partner module ke URLs
import { Router } from "express";
import { uploadPartnerLogo } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { addPartner, editPartner, getPartners, removePartner } from "./partner.controller.js";
import { partnerSchema } from "./partner.validation.js";

const router = Router();

// Logo "logo" naam se aati hai (pehle upload, phir baqi fields ki validation)
const uploadLogo = uploadPartnerLogo.single("logo");

router.get("/", getPartners);
router.post("/", uploadLogo, validate(partnerSchema), addPartner);
router.put("/:id", uploadLogo, validate(partnerSchema), editPartner);
router.delete("/:id", removePartner);

export default router;
