// Driver ki business logic
import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import path from "path";
import { driverDocumentsFolder } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import { createDriver, findAllDrivers, findDriverById, findDriverByPhone } from "./driver.repository.js";
import { DRIVER_DOCUMENT_KEYS, DRIVER_VEHICLE_TYPES, DriverDocumentFiles, DriverInput, DriverRecord, DriverResponse } from "./driver.types.js";

const SALT_ROUNDS = 10;

// Database wale driver ko frontend ke format me badalta hai (pinHash aur file names nahi bheje jate)
function toDriverResponse(driver: DriverRecord): DriverResponse {
  const uploadedDocuments: string[] = [];
  for (const key of DRIVER_DOCUMENT_KEYS) {
    if (driver.documents[key]) {
      uploadedDocuments.push(key);
    }
  }

  return {
    id: driver._id.toString(),
    fullName: driver.fullName,
    phone: driver.phone,
    email: driver.email,
    city: driver.city,
    preferredLanguage: driver.preferredLanguage,
    languages: driver.languages,
    areaName: driver.areaName,
    postcode: driver.postcode,
    address: driver.address,
    vehicleTypeName: driver.vehicleTypeName,
    vehicleMakeModel: driver.vehicleMakeModel,
    vehicleColour: driver.vehicleColour,
    vehicleYear: driver.vehicleYear,
    registrationNumber: driver.registrationNumber,
    licenceNumber: driver.licenceNumber,
    uploadedDocuments: uploadedDocuments,
    status: driver.status,
    createdAt: driver.createdAt.toISOString(),
  };
}

export async function getAllDrivers(): Promise<DriverResponse[]> {
  const drivers = await findAllDrivers();
  return drivers.map((driver) => toDriverResponse(driver as unknown as DriverRecord));
}

// Website se aayi nayi driver application save karta hai (details + 7 documents)
export async function createDriverApplication(input: DriverInput, documents: DriverDocumentFiles): Promise<DriverResponse> {
  // Saare 7 documents zaroori hain
  for (const key of DRIVER_DOCUMENT_KEYS) {
    if (!documents[key]) {
      throw new AppError("Please upload all 7 required documents", 400);
    }
  }

  const existingDriver = await findDriverByPhone(input.phone);
  if (existingDriver) {
    throw new AppError("An application with this phone number already exists", 409);
  }

  // Vehicle type standard list me se ho, ya Vehicles page me add ki hui ho
  let isKnownVehicleType = false;
  for (const vehicleType of DRIVER_VEHICLE_TYPES) {
    if (vehicleType === input.vehicleType) {
      isKnownVehicleType = true;
    }
  }
  if (!isKnownVehicleType) {
    const vehicles = await getAllVehicles();
    for (const vehicle of vehicles) {
      if (vehicle.name === input.vehicleType) {
        isKnownVehicleType = true;
      }
    }
  }
  if (!isKnownVehicleType) {
    throw new AppError("Selected vehicle type was not found", 400);
  }

  const pinHash = await bcrypt.hash(input.pin, SALT_ROUNDS);
  const driver = await createDriver({
    fullName: input.fullName,
    phone: input.phone,
    pinHash: pinHash,
    email: input.email,
    city: input.city,
    preferredLanguage: input.preferredLanguage,
    languages: input.languages,
    areaName: input.areaName,
    postcode: input.postcode,
    address: input.address,
    vehicleTypeName: input.vehicleType,
    vehicleMakeModel: input.vehicleMakeModel,
    vehicleColour: input.vehicleColour,
    vehicleYear: input.vehicleYear,
    registrationNumber: input.registrationNumber,
    licenceNumber: input.licenceNumber,
    documents: documents,
  });
  return toDriverResponse(driver.toObject() as unknown as DriverRecord);
}

// Ek driver ke ek document ki file ka poora path (admin ko dikhane ke liye)
export async function getDriverDocumentPath(driverId: string, documentKey: string): Promise<string> {
  if (!isValidObjectId(driverId)) {
    throw new AppError("Driver not found", 404);
  }
  const driver = (await findDriverById(driverId)) as unknown as DriverRecord | null;
  if (!driver) {
    throw new AppError("Driver not found", 404);
  }

  let fileName = "";
  for (const key of DRIVER_DOCUMENT_KEYS) {
    if (key === documentKey) {
      fileName = driver.documents[key];
    }
  }
  if (!fileName) {
    throw new AppError("Document not found", 404);
  }
  return path.join(driverDocumentsFolder, fileName);
}
