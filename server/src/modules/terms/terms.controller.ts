// Terms & Conditions ke requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import { getTerms, updateTerms } from "./terms.service.js";

// GET /api/terms
export async function readTerms(req: Request, res: Response) {
  const terms = await getTerms();
  res.json(terms);
}

// PUT /api/terms
export async function saveTermsPage(req: Request, res: Response) {
  const terms = await updateTerms(req.body);
  res.json(terms);
}
