// Multer ki setting: car, airport, station, port, event aur blog images ko disk par save karta hai
import fs from "fs";
import { NextFunction, Request, Response } from "express";
import multer from "multer";
import path from "path";
import { env } from "../config/env.js";
import { DRIVER_DOCUMENT_KEYS } from "../modules/driver/driver.types.js";
import { AppError } from "../utils/AppError.js";

export const MAX_IMAGE_SIZE_MB = 2;
// Ek airport ki zyada se zyada itni images
export const MAX_AIRPORT_IMAGES = 5;
// Ek airport route ki zyada se zyada itni images
export const MAX_AIRPORT_ROUTE_IMAGES = 5;
// Ek station ki zyada se zyada itni images
export const MAX_STATION_IMAGES = 5;
// Ek station route ki zyada se zyada itni images
export const MAX_STATION_ROUTE_IMAGES = 5;
// Ek port ki zyada se zyada itni images
export const MAX_PORT_IMAGES = 5;
// Ek port route ki zyada se zyada itni images
export const MAX_PORT_ROUTE_IMAGES = 5;
// Ek city ki zyada se zyada itni images
export const MAX_CITY_IMAGES = 5;
// Ek city route ki zyada se zyada itni images
export const MAX_CITY_ROUTE_IMAGES = 5;
// Ek event ki zyada se zyada itni images
export const MAX_EVENT_IMAGES = 5;
// Ek tour ki zyada se zyada itni images
export const MAX_TOUR_IMAGES = 8;
const allowedImageTypes =["image/jpeg", "image/png", "image/webp"];

// Vehicle images is folder me jaengi: uploads/vehicles
export const vehicleImagesFolder = path.join(env.uploadsFolder, "vehicles");
fs.mkdirSync(vehicleImagesFolder, { recursive: true });

// Airport images is folder me jaengi: uploads/airports
export const airportImagesFolder = path.join(env.uploadsFolder, "airports");
fs.mkdirSync(airportImagesFolder, { recursive: true });

// Airport route images is folder me jaengi: uploads/airport-routes
export const airportRouteImagesFolder = path.join(env.uploadsFolder, "airport-routes");
fs.mkdirSync(airportRouteImagesFolder, { recursive: true });

// Station images is folder me jaengi: uploads/stations
export const stationImagesFolder = path.join(env.uploadsFolder, "stations");
fs.mkdirSync(stationImagesFolder, { recursive: true });

// Station route images is folder me jaengi: uploads/station-routes
export const stationRouteImagesFolder = path.join(env.uploadsFolder, "station-routes");
fs.mkdirSync(stationRouteImagesFolder, { recursive: true });

// Port images is folder me jaengi: uploads/ports
export const portImagesFolder = path.join(env.uploadsFolder, "ports");
fs.mkdirSync(portImagesFolder, { recursive: true });

// Port route images is folder me jaengi: uploads/port-routes
export const portRouteImagesFolder = path.join(env.uploadsFolder, "port-routes");
fs.mkdirSync(portRouteImagesFolder, { recursive: true });

// City images is folder me jaengi: uploads/cities
export const cityImagesFolder = path.join(env.uploadsFolder, "cities");
fs.mkdirSync(cityImagesFolder, { recursive: true });

// City route images is folder me jaengi: uploads/city-routes
export const cityRouteImagesFolder = path.join(env.uploadsFolder, "city-routes");
fs.mkdirSync(cityRouteImagesFolder, { recursive: true });

// Event images is folder me jaengi: uploads/events
export const eventImagesFolder = path.join(env.uploadsFolder, "events");
fs.mkdirSync(eventImagesFolder, { recursive: true });

// Partner logos is folder me jaengi: uploads/partners
export const partnerLogosFolder = path.join(env.uploadsFolder, "partners");
fs.mkdirSync(partnerLogosFolder, { recursive: true });

// Employee ki image is folder me jaegi: uploads/employees
export const employeeImagesFolder = path.join(env.uploadsFolder, "employees");
fs.mkdirSync(employeeImagesFolder, { recursive: true });

// Tour images is folder me jaengi: uploads/tours
export const tourImagesFolder = path.join(env.uploadsFolder, "tours");
fs.mkdirSync(tourImagesFolder, { recursive: true });

// Blog ki cover image aur blog ke andar lagi images is folder me jaengi: uploads/blogs
export const blogImagesFolder = path.join(env.uploadsFolder, "blogs");
fs.mkdirSync(blogImagesFolder, { recursive: true });

// Blog ka content (HTML) text field me aata hai, is liye us ki size limit thodi barhai hai
const MAX_BLOG_TEXT_FIELD_MB = 2;

// Ek folder ke liye storage banata hai (file ko us folder me unique naam se save karta hai)
function createStorage(folder: string) {
  return multer.diskStorage({
    destination: (req, file, callback) => {
      callback(null, folder);
    },
    // Unique naam banao taake do files ka naam kabhi same na ho
    filename: (req, file, callback) => {
      const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1000000);
      callback(null, uniqueName + path.extname(file.originalname).toLowerCase());
    },
  });
}

// Sirf JPG, PNG aur WEBP images allow hain
function checkImageType(req: unknown, file: Express.Multer.File, callback: multer.FileFilterCallback) {
  if (allowedImageTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new AppError("Use a JPG, PNG or WEBP image", 400));
  }
}

export const uploadVehicleImage = multer({
  storage: createStorage(vehicleImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024 },
});

export const uploadAirportImages = multer({
  storage: createStorage(airportImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_AIRPORT_IMAGES },
});

export const uploadAirportRouteImages = multer({
  storage: createStorage(airportRouteImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_AIRPORT_ROUTE_IMAGES },
});

export const uploadStationImages = multer({
  storage: createStorage(stationImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_STATION_IMAGES },
});

export const uploadStationRouteImages = multer({
  storage: createStorage(stationRouteImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_STATION_ROUTE_IMAGES },
});

export const uploadPortImages = multer({
  storage: createStorage(portImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_PORT_IMAGES },
});

export const uploadPortRouteImages = multer({
  storage: createStorage(portRouteImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_PORT_ROUTE_IMAGES },
});

export const uploadCityImages = multer({
  storage: createStorage(cityImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_CITY_IMAGES },
});

export const uploadCityRouteImages = multer({
  storage: createStorage(cityRouteImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_CITY_ROUTE_IMAGES },
});

export const uploadEventImages = multer({
  storage: createStorage(eventImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_EVENT_IMAGES },
});

// Partner ki sirf ek logo
export const uploadPartnerLogo = multer({
  storage: createStorage(partnerLogosFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: 1 },
});

// Employee ki sirf ek image (optional)
export const uploadEmployeeImage = multer({
  storage: createStorage(employeeImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: 1 },
});

export const uploadTourImages = multer({
  storage: createStorage(tourImagesFolder),
  fileFilter: checkImageType,
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: MAX_TOUR_IMAGES },
});

// Blog ke liye ek waqt me ek image (cover image, ya editor me lagane wali image)
export const uploadBlogImage = multer({
  storage: createStorage(blogImagesFolder),
  fileFilter: checkImageType,
  limits: {
    fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024,
    files: 1,
    fieldSize: MAX_BLOG_TEXT_FIELD_MB * 1024 * 1024,
  },
});

// ---------- Driver documents ----------
// Documents (licence, MOT, PCO...) private hain: yeh folder "uploads" ke bahar hai, is liye
// browser me seedha link se nahi khulte. Sirf admin login ke saath khol sakta hai
export const MAX_DRIVER_DOCUMENT_SIZE_MB = 30;
const allowedDocumentTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export const driverDocumentsFolder = path.resolve(process.cwd(), "private-uploads", "drivers");
fs.mkdirSync(driverDocumentsFolder, { recursive: true });

// Documents me JPG, PNG, WEBP aur PDF allow hain
function checkDocumentType(req: unknown, file: Express.Multer.File, callback: multer.FileFilterCallback) {
  if (allowedDocumentTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new AppError("Documents must be a JPG, PNG, WEBP or PDF file", 400));
  }
}

const driverDocumentsMulter = multer({
  storage: createStorage(driverDocumentsFolder),
  fileFilter: checkDocumentType,
  limits: { fileSize: MAX_DRIVER_DOCUMENT_SIZE_MB * 1024 * 1024, files: DRIVER_DOCUMENT_KEYS.length },
});

const driverDocumentFields = DRIVER_DOCUMENT_KEYS.map((key) => ({ name: key, maxCount: 1 }));

// 7 documents ek saath lo. Multer ke errors ko saaf message wale error me badalta hai
export function uploadDriverDocuments(req: Request, res: Response, next: NextFunction) {
  driverDocumentsMulter.fields(driverDocumentFields)(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(new AppError("Each document must be " + MAX_DRIVER_DOCUMENT_SIZE_MB + " MB or smaller", 400));
      } else {
        next(new AppError("Upload only the 7 required documents", 400));
      }
      return;
    }
    next(error);
  });
}
