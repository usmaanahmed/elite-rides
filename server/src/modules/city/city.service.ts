// City ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { cityImagesFolder, MAX_CITY_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { deleteRoutesOfCity } from "../cityRoute/cityRoute.service.js";
import {
  createCity as saveCity,
  deleteCityById,
  findAllCities,
  findCityById,
  findHighestSortOrder,
  saveCityOrder,
  updateCityById,
} from "./city.repository.js";
import { CityInput, CityRecord, CityResponse, CityUpdateInput } from "./city.types.js";

// Database wali city ko frontend ke format me badalta hai
function toCityResponse(city: CityRecord): CityResponse {
  const images = city.imageFileNames.map((fileName) => {
    return { fileName: fileName, url: "/uploads/cities/" + fileName };
  });

  return {
    id: city._id.toString(),
    name: city.name,
    address: city.address,
    description: city.description,
    images: images,
  };
}

// Disk se images delete karta hai (file names ki list do)
async function deleteImageFiles(fileNames: string[]): Promise<void> {
  for (const fileName of fileNames) {
    await deleteFile(path.join(cityImagesFolder, fileName));
  }
}

export async function getAllCities(): Promise<CityResponse[]> {
  const cities = await findAllCities();
  return cities.map((city) => toCityResponse(city as unknown as CityRecord));
}

// Admin ke drag karne ke baad nayi tarteeb save karo. List me saari cities honi chahiye
export async function reorderCities(cityIds: string[]): Promise<void> {
  const cities = await findAllCities();
  if (cityIds.length !== cities.length) {
    throw new AppError("The city list is out of date. Please refresh the page and try again.", 400);
  }

  for (const city of cities) {
    if (!cityIds.includes(city._id.toString())) {
      throw new AppError("The city list is out of date. Please refresh the page and try again.", 400);
    }
  }

  await saveCityOrder(cityIds);
}

// Ek city us ki id se (na mile to 404)
export async function getCityById(id: string): Promise<CityResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("City not found", 404);
  }

  const city = await findCityById(id);
  if (!city) {
    throw new AppError("City not found", 404);
  }

  return toCityResponse(city as unknown as CityRecord);
}

// Nayi city banao. newImageFileNames wo images hain jo multer ne save kar di hain
export async function createCity(input: CityInput, newImageFileNames: string[]): Promise<CityResponse> {
  try {
    // Nayi city list me sab se aakhir me aati hai
    const highestSortOrder = await findHighestSortOrder();
    const city = await saveCity({ ...input, imageFileNames: newImageFileNames, sortOrder: highestSortOrder + 1 });
    return toCityResponse(city.toObject() as unknown as CityRecord);
  } catch (error) {
    // City save nahi hui to upload ho chuki images disk par bekaar na padi rahein
    await deleteImageFiles(newImageFileNames);
    throw error;
  }
}

// City edit karo: kuch purani images hatao, nayi jodo (total MAX_CITY_IMAGES se zyada nahi)
export async function updateCity(
  id: string,
  input: CityUpdateInput,
  newImageFileNames: string[]
): Promise<CityResponse> {
  if (!isValidObjectId(id)) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("City not found", 404);
  }

  const existingCity = await findCityById(id);
  if (!existingCity) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("City not found", 404);
  }

  // Sirf wohi images hatao jo is city ki apni hain
  const removedFileNames: string[] = [];
  const keptFileNames: string[] = [];
  for (const fileName of existingCity.imageFileNames) {
    if (input.removedImages.includes(fileName)) {
      removedFileNames.push(fileName);
    } else {
      keptFileNames.push(fileName);
    }
  }

  const allFileNames = [...keptFileNames, ...newImageFileNames];
  if (allFileNames.length > MAX_CITY_IMAGES) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("A city can have up to " + MAX_CITY_IMAGES + " images", 400);
  }

  const updatedCity = await updateCityById(id, {
    name: input.name,
    address: input.address,
    description: input.description,
    imageFileNames: allFileNames,
  });
  if (!updatedCity) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("City not found", 404);
  }

  await deleteImageFiles(removedFileNames);
  return toCityResponse(updatedCity as unknown as CityRecord);
}

// City, us ki saari images aur saari routes delete karo
export async function deleteCity(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("City not found", 404);
  }

  const deletedCity = await deleteCityById(id);
  if (!deletedCity) {
    throw new AppError("City not found", 404);
  }

  await deleteRoutesOfCity(id);
  await deleteImageFiles(deletedCity.imageFileNames);
}
