// City route ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { cityRouteImagesFolder, MAX_CITY_ROUTE_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getCityById } from "../city/city.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  createCityRoute as saveCityRoute,
  deleteCityRouteById,
  deleteRoutesByCityId,
  findAllCityRoutes,
  findCityRouteById,
  findRoutesByCityId,
  updateCityRouteById,
} from "./cityRoute.repository.js";
import { CityRouteInput, CityRouteRecord, CityRouteResponse, CityRouteUpdateInput } from "./cityRoute.types.js";

// Database wali route ko frontend ke format me badalta hai
function toCityRouteResponse(route: CityRouteRecord): CityRouteResponse {
  // Purani routes me images nahi hoti, to khali list
  const imageFileNames = route.imageFileNames ?? [];
  const images = imageFileNames.map((fileName) => {
    return { fileName: fileName, url: "/uploads/city-routes/" + fileName };
  });

  return {
    id: route._id.toString(),
    cityId: route.cityId.toString(),
    name: route.name,
    address: route.address,
    prices: route.prices.map((item) => ({ vehicleId: item.vehicleId, price: item.price })),
    images: images,
  };
}

// Disk se images delete karta hai (file names ki list do)
async function deleteImageFiles(fileNames: string[]): Promise<void> {
  for (const fileName of fileNames) {
    await deleteFile(path.join(cityRouteImagesFolder, fileName));
  }
}

// City mojood honi chahiye, har price ki vehicle mojood ho, aur ek vehicle ki price do baar nahi
async function checkRouteInput(input: CityRouteInput): Promise<void> {
  // City na mile to yeh khud 404 "City not found" phenkta hai
  await getCityById(input.cityId);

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

// Saari routes (sab cities ki)
export async function getAllCityRoutes(): Promise<CityRouteResponse[]> {
  const routes = await findAllCityRoutes();
  return routes.map((route) => toCityRouteResponse(route as unknown as CityRouteRecord));
}

// Ek route us ki id se (na mile to 404)
export async function getCityRouteById(id: string): Promise<CityRouteResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const route = await findCityRouteById(id);
  if (!route) {
    throw new AppError("Route not found", 404);
  }

  return toCityRouteResponse(route as unknown as CityRouteRecord);
}

// Nayi route banao. newImageFileNames wo images hain jo multer ne save kar di hain
export async function createCityRoute(
  input: CityRouteInput,
  newImageFileNames: string[]
): Promise<CityRouteResponse> {
  try {
    await checkRouteInput(input);
    const route = await saveCityRoute({ ...input, imageFileNames: newImageFileNames });
    return toCityRouteResponse(route.toObject() as unknown as CityRouteRecord);
  } catch (error) {
    // Route save nahi hui to upload ho chuki images disk par bekaar na padi rahein
    await deleteImageFiles(newImageFileNames);
    throw error;
  }
}

// Route edit karo: kuch purani images hatao, nayi jodo (total MAX_CITY_ROUTE_IMAGES se zyada nahi)
export async function updateCityRoute(
  id: string,
  input: CityRouteUpdateInput,
  newImageFileNames: string[]
): Promise<CityRouteResponse> {
  if (!isValidObjectId(id)) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  const existingRoute = await findCityRouteById(id);
  if (!existingRoute) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  try {
    await checkRouteInput(input);
  } catch (error) {
    await deleteImageFiles(newImageFileNames);
    throw error;
  }

  // Sirf wohi images hatao jo is route ki apni hain
  const removedFileNames: string[] = [];
  const keptFileNames: string[] = [];
  for (const fileName of existingRoute.imageFileNames ?? []) {
    if (input.removedImages.includes(fileName)) {
      removedFileNames.push(fileName);
    } else {
      keptFileNames.push(fileName);
    }
  }

  const allFileNames = [...keptFileNames, ...newImageFileNames];
  if (allFileNames.length > MAX_CITY_ROUTE_IMAGES) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("A route can have up to " + MAX_CITY_ROUTE_IMAGES + " images", 400);
  }

  const updatedRoute = await updateCityRouteById(id, {
    cityId: input.cityId,
    name: input.name,
    address: input.address,
    prices: input.prices,
    imageFileNames: allFileNames,
  });
  if (!updatedRoute) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  await deleteImageFiles(removedFileNames);
  return toCityRouteResponse(updatedRoute as unknown as CityRouteRecord);
}

// Route aur us ki saari images delete karo
export async function deleteCityRoute(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const deletedRoute = await deleteCityRouteById(id);
  if (!deletedRoute) {
    throw new AppError("Route not found", 404);
  }

  await deleteImageFiles(deletedRoute.imageFileNames ?? []);
}

// City delete hone par us ki saari routes (aur un ki images) hata deta hai (city service isko call karti hai)
export async function deleteRoutesOfCity(cityId: string): Promise<void> {
  const routes = await findRoutesByCityId(cityId);
  for (const route of routes) {
    await deleteImageFiles(route.imageFileNames ?? []);
  }
  await deleteRoutesByCityId(cityId);
}
