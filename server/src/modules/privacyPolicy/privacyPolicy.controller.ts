// Privacy Policy ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { getPrivacyPolicy, updatePrivacyPolicy } from "./privacyPolicy.service.js";

// GET /api/privacy-policy
export async function readPrivacyPolicy(req: Request, res: Response) {
  const privacyPolicy = await getPrivacyPolicy();
  res.json(privacyPolicy);
}

// PUT /api/privacy-policy
export async function savePrivacyPolicyPage(req: Request, res: Response) {
  const privacyPolicy = await updatePrivacyPolicy(req.body);
  res.json(privacyPolicy);
}
