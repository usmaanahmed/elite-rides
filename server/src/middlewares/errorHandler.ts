// Saray errors yahan aa kar handle hotay hain
import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { MAX_AIRPORT_IMAGES, MAX_IMAGE_SIZE_MB } from "./upload.js";

export function errorHandler(error: Error, req: Request, res: Response, next: NextFunction) {
  // Humara apna error (status code ke saath)
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  // Multer ka error, e.g. image bohat bari hai
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ message: "Image must be " + MAX_IMAGE_SIZE_MB + " MB or smaller" });
    } else if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      res.status(400).json({ message: "You can upload up to " + MAX_AIRPORT_IMAGES + " images" });
    } else {
      res.status(400).json({ message: error.message });
    }
    return;
  }

  console.log(error);
  // Technical message user ko nahi dikhate (woh sirf console me hai), user ko saaf message milta hai
  res.status(500).json({ message: "Something went wrong on our side. Please try again in a few minutes." });
}
