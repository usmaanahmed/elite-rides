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
  countRoutesByCityId,
  deleteCityRouteById,
  deleteRoutesByCityId,
  findAllCityRoutes,
  findCityRouteById,
  findLastRouteOfCity,
  findRoutesByCityId,
  findRoutesPageByCityId,
  updateCityRouteById,
  updateSortOrderById,
} from "./cityRoute.repository.js";
import {
  CityRouteInput,
  CityRouteRecord,
  CityRouteResponse,
  CityRoutesPageResponse,
  CityRouteUpdateInput,
  ReorderCityRoutesInput,
} from "./cityRoute.types.js";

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

// Ek city ki saari routes (admin ki tarteeb me)
export async function getRoutesOfCity(cityId: string): Promise<CityRouteResponse[]> {
  if (!isValidObjectId(cityId)) {
    return [];
  }
  const routes = await findRoutesByCityId(cityId);
  return routes.map((route) => toCityRouteResponse(route as unknown as CityRouteRecord));
}

// Ek city ki routes ka ek page (page 1 se shuru hota hai)
export async function getRoutesPageOfCity(
  cityId: string,
  pageText: unknown,
  limitText: unknown
): Promise<CityRoutesPageResponse> {
  let page = Number(pageText);
  if (!Number.isInteger(page) || page < 1) {
    page = 1;
  }
  let limit = Number(limitText);
  if (!Number.isInteger(limit) || limit < 1) {
    limit = 5;
  }
  if (limit > 50) {
    limit = 50;
  }

  if (!isValidObjectId(cityId)) {
    return { items: [], total: 0, page: 1, limit: limit, totalPages: 1 };
  }

  const total = await countRoutesByCityId(cityId);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  // Aakhri page se aage maanga ho to aakhri page do
  if (page > totalPages) {
    page = totalPages;
  }

  const routes = await findRoutesPageByCityId(cityId, (page - 1) * limit, limit);
  const items = routes.map((route) => toCityRouteResponse(route as unknown as CityRouteRecord));
  return { items: items, total: total, page: page, limit: limit, totalPages: totalPages };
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
    // Nayi route city ki routes me sab se aakhir me aati hai
    const lastRoute = await findLastRouteOfCity(input.cityId);
    let sortOrder = 0;
    if (lastRoute) {
      sortOrder = (lastRoute.sortOrder ?? 0) + 1;
    }
    const route = await saveCityRoute({ ...input, imageFileNames: newImageFileNames, sortOrder: sortOrder });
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

// Ek city ki routes ki nayi tarteeb save karo.
// routeIds sirf ek page ki routes ho sakti hain: wo usi jagah (slots) me nayi tarteeb se baithti hain jo pehle unke paas thi
export async function reorderCityRoutes(input: ReorderCityRoutesInput): Promise<void> {
  const allRoutes = await getRoutesOfCity(input.cityId);
  const allRouteIds = allRoutes.map((route) => route.id);

  // Har id is city ki apni route ki honi chahiye
  const slots: number[] = [];
  for (const routeId of input.routeIds) {
    const slot = allRouteIds.indexOf(routeId);
    if (slot === -1) {
      throw new AppError("One of the routes does not belong to this city. Reload the page and try again.", 400);
    }
    slots.push(slot);
  }

  // Slots chhote se bade, phir nayi tarteeb ki ids un me rakho
  slots.sort((first, second) => first - second);
  for (let index = 0; index < slots.length; index++) {
    allRouteIds[slots[index]] = input.routeIds[index];
  }

  for (let position = 0; position < allRouteIds.length; position++) {
    await updateSortOrderById(allRouteIds[position], position);
  }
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
