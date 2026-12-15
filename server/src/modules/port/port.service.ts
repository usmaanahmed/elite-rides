// Port ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { portImagesFolder, MAX_PORT_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { deleteRoutesOfPort } from "../portRoute/portRoute.service.js";
import {
  createPort as savePort,
  deletePortById,
  findPortById,
  findAllPorts,
  findHighestSortOrder,
  savePortOrder,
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
    // Purani ports me address save nahi hota, unke liye ""
    address: port.address || "",
    images: images,
  };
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

// Admin ke drag karne ke baad nayi tarteeb save karo. List me saari ports honi chahiye
export async function reorderPorts(portIds: string[]): Promise<void> {
  const ports = await findAllPorts();
  if (portIds.length !== ports.length) {
    throw new AppError("The port list is out of date. Please refresh the page and try again.", 400);
  }

  for (const port of ports) {
    if (!portIds.includes(port._id.toString())) {
      throw new AppError("The port list is out of date. Please refresh the page and try again.", 400);
    }
  }

  await savePortOrder(portIds);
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
    // Nayi port list me sab se aakhir me aati hai
    const highestSortOrder = await findHighestSortOrder();
    const port = await savePort({ ...input, imageFileNames: newImageFileNames, sortOrder: highestSortOrder + 1 });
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
    address: input.address,
    imageFileNames: allFileNames,
  });
  if (!updatedPort) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Port not found", 404);
  }

  await deleteImageFiles(removedFileNames);
  return toPortResponse(updatedPort as unknown as PortRecord);
}

// Port, us ki saari images aur saari routes delete karo
export async function deletePort(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Port not found", 404);
  }

  const deletedPort = await deletePortById(id);
  if (!deletedPort) {
    throw new AppError("Port not found", 404);
  }

  await deleteRoutesOfPort(id);
  await deleteImageFiles(deletedPort.imageFileNames);
}
