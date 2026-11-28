// Port ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { portImagesFolder, MAX_PORT_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  createPort as savePort,
  deletePortById,
  findPortById,
  findAllPorts,
  updatePortById,
} from "./port.repository.js";
import { PortInput, PortRecord, PortResponse, PortUpdateInput } from "./port.types.js";

// Database wali port ko frontend ke format me badalta hai
function toPortResponse(port: PortRecord): PortResponse {
  const images = port.imageFileNames.map((fileName) => {
    return { fileName: fileName, url: "/uploads/ports/" + fileName };
  });

  return {
    id: port._id.toString(),
    name: port.name,
    description: port.description,
    address: port.address,
    // Purani ports me prices nahi hoti, to khali list
    prices: (port.prices ?? []).map((item) => ({ vehicleId: item.vehicleId, price: item.price })),
    images: images,
  };
}

// Har price ki vehicle mojood honi chahiye, aur ek vehicle ki price do baar nahi
async function checkPrices(input: PortInput): Promise<void> {
  const vehicles = await getAllVehicles();
  const usedVehicleIds: string[] = [];

  for (const item of input.prices) {
    const vehicleExists = vehicles.some((vehicle) => vehicle.id === item.vehicleId);
    if (!vehicleExists) {
      throw new AppError("prices: One of the vehicles no longer exists. Reload the page and try again.", 400);
    }
    if (usedVehicleIds.includes(item.vehicleId)) {
      throw new AppError("prices: A vehicle can only have one price", 400);
    }
    usedVehicleIds.push(item.vehicleId);
  }
}

// Disk se images delete karta hai (file names ki list do)
async function deleteImageFiles(fileNames: string[]): Promise<void> {
  for (const fileName of fileNames) {
    await deleteFile(path.join(portImagesFolder, fileName));
  }
}

export async function getAllPorts(): Promise<PortResponse[]> {
  const ports = await findAllPorts();
  return ports.map((port) => toPortResponse(port as unknown as PortRecord));
}

// Ek port us ki id se (na mile to 404)
export async function getPortById(id: string): Promise<PortResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("Port not found", 404);
  }

  const port = await findPortById(id);
  if (!port) {
    throw new AppError("Port not found", 404);
  }

  return toPortResponse(port as unknown as PortRecord);
}

// Nayi port banao. newImageFileNames wo images hain jo multer ne save kar di hain
export async function createPort(input: PortInput, newImageFileNames: string[]): Promise<PortResponse> {
  try {
    await checkPrices(input);
    const port = await savePort({ ...input, imageFileNames: newImageFileNames });
    return toPortResponse(port.toObject() as unknown as PortRecord);
  } catch (error) {
    // Port save nahi hui to upload ho chuki images disk par bekaar na padi rahein
    await deleteImageFiles(newImageFileNames);
    throw error;
  }
}

// Port edit karo: kuch purani images hatao, nayi jodo (total MAX_PORT_IMAGES se zyada nahi)
export async function updatePort(
  id: string,
  input: PortUpdateInput,
  newImageFileNames: string[]
): Promise<PortResponse> {
  if (!isValidObjectId(id)) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Port not found", 404);
  }

  const existingPort = await findPortById(id);
  if (!existingPort) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Port not found", 404);
  }

  try {
    await checkPrices(input);
  } catch (error) {
    await deleteImageFiles(newImageFileNames);
    throw error;
  }

  // Sirf wohi images hatao jo is port ki apni hain
  const removedFileNames: string[] = [];
  const keptFileNames: string[] = [];
  for (const fileName of existingPort.imageFileNames) {
    if (input.removedImages.includes(fileName)) {
      removedFileNames.push(fileName);
    } else {
      keptFileNames.push(fileName);
    }
  }

  const allFileNames = [...keptFileNames, ...newImageFileNames];
  if (allFileNames.length > MAX_PORT_IMAGES) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("A port can have up to " + MAX_PORT_IMAGES + " images", 400);
  }

  const updatedPort = await updatePortById(id, {
    name: input.name,
    description: input.description,
    address: input.address,
    prices: input.prices,
    imageFileNames: allFileNames,
  });
  if (!updatedPort) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Port not found", 404);
  }

  await deleteImageFiles(removedFileNames);
  return toPortResponse(updatedPort as unknown as PortRecord);
}

// Port aur us ki saari images delete karo
export async function deletePort(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Port not found", 404);
  }

  const deletedPort = await deletePortById(id);
  if (!deletedPort) {
    throw new AppError("Port not found", 404);
  }

  await deleteImageFiles(deletedPort.imageFileNames);
}
