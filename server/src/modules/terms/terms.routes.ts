// Terms & Conditions module ke URLs
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { readTerms, saveTermsPage } from "./terms.controller.js";
import { termsSchema } from "./terms.validation.js";

const router = Router();

router.get("/", readTerms);
router.put("/", validate(termsSchema), saveTermsPage);

export default router;
