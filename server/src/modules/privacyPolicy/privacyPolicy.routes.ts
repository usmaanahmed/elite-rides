// Privacy Policy module ke URLs
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { readPrivacyPolicy, savePrivacyPolicyPage } from "./privacyPolicy.controller.js";
import { privacyPolicySchema } from "./privacyPolicy.validation.js";

const router = Router();

router.get("/", readPrivacyPolicy);
router.put("/", validate(privacyPolicySchema), savePrivacyPolicyPage);

export default router;
