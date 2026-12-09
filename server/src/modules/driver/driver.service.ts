// Driver ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { driverDocumentsFolder } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import { createDriver, deleteDriverById, findAllDrivers, findDriverById, findDriverByPhone } from "./driver.repository.js";
import { DRIVER_DOCUMENT_KEYS, DRIVER_VEHICLE_TYPES, DriverDocumentFiles, DriverInput, DriverRecord, DriverResponse } from "./driver.types.js";

// Database wale driver ko frontend ke format me badalta hai (file names nahi bheje jate)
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
    // Purani applications me airports nahi hote, is liye khali list
    airports: driver.airports || [],
    vehicleTypeName: driver.vehicleTypeName,
    vehicleMakeModel: driver.vehicleMakeModel,
    vehicleColour: driver.vehicleColour,
    vehicleYear: driver.vehicleYear,
    registrationNumber: driver.registrationNumber,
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

  const driver = await createDriver({
    fullName: input.fullName,
    phone: input.phone,
    email: input.email,
    city: input.city,
    preferredLanguage: input.preferredLanguage,
    languages: input.languages,
    airports: input.airports,
    vehicleTypeName: input.vehicleType,
    vehicleMakeModel: input.vehicleMakeModel,
    vehicleColour: input.vehicleColour,
    vehicleYear: input.vehicleYear,
    registrationNumber: input.registrationNumber,
    documents: documents,
  });
  return toDriverResponse(driver.toObject() as unknown as DriverRecord);
}

// Driver ki application aur us ki saari 7 document files delete karta hai
export async function deleteDriver(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Driver not found", 404);
  }

  const deletedDriver = (await deleteDriverById(id)) as unknown as DriverRecord | null;
  if (!deletedDriver) {
    throw new AppError("Driver not found", 404);
  }

  for (const key of DRIVER_DOCUMENT_KEYS) {
    const fileName = deletedDriver.documents[key];
    if (fileName) {
      await deleteFile(path.join(driverDocumentsFolder, fileName));
    }
  }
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
