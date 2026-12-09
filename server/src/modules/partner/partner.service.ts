// Partner ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { partnerLogosFolder } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import {
  createPartner as savePartner,
  deletePartnerById,
  findAllPartners,
  findPartnerById,
  updatePartnerById,
} from "./partner.repository.js";
import { PartnerInput, PartnerRecord, PartnerResponse } from "./partner.types.js";

// Database wala partner frontend ke format me badalta hai
function toPartnerResponse(partner: PartnerRecord): PartnerResponse {
  return {
    id: partner._id.toString(),
    name: partner.name,
    logoUrl: "/uploads/partners/" + partner.logoFileName,
  };
}

// Disk se logo delete karta hai
async function deleteLogoFile(fileName: string): Promise<void> {
  await deleteFile(path.join(partnerLogosFolder, fileName));
}

export async function getAllPartners(): Promise<PartnerResponse[]> {
  const partners = await findAllPartners();
  return partners.map((partner) => toPartnerResponse(partner as unknown as PartnerRecord));
}

// Naya partner banao. logoFileName wo logo hai jo multer ne save kar di hai
export async function createPartner(input: PartnerInput, logoFileName: string): Promise<PartnerResponse> {
  try {
    const partner = await savePartner({ name: input.name, logoFileName: logoFileName });
    return toPartnerResponse(partner.toObject() as unknown as PartnerRecord);
  } catch (error) {
    // Partner save nahi hua to upload ho chuki logo disk par bekaar na padi rahe
    await deleteLogoFile(logoFileName);
    throw error;
  }
}

// Partner edit karo. Nayi logo di ho to purani delete kar do
export async function updatePartner(id: string, input: PartnerInput, newLogoFileName?: string): Promise<PartnerResponse> {
  if (!isValidObjectId(id)) {
    if (newLogoFileName) {
      await deleteLogoFile(newLogoFileName);
    }
    throw new AppError("Partner not found", 404);
  }

  const existingPartner = await findPartnerById(id);
  if (!existingPartner) {
    if (newLogoFileName) {
      await deleteLogoFile(newLogoFileName);
    }
    throw new AppError("Partner not found", 404);
  }

  const dataToSave: { name: string; logoFileName?: string } = { name: input.name };
  if (newLogoFileName) {
    dataToSave.logoFileName = newLogoFileName;
  }

  const updatedPartner = await updatePartnerById(id, dataToSave);
  if (!updatedPartner) {
    throw new AppError("Partner not found", 404);
  }

  if (newLogoFileName) {
    await deleteLogoFile(existingPartner.logoFileName);
  }

  return toPartnerResponse(updatedPartner as unknown as PartnerRecord);
}

// Partner aur us ki logo dono delete karo
export async function deletePartner(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Partner not found", 404);
  }

  const deletedPartner = await deletePartnerById(id);
  if (!deletedPartner) {
    throw new AppError("Partner not found", 404);
  }

  await deleteLogoFile(deletedPartner.logoFileName);
}
