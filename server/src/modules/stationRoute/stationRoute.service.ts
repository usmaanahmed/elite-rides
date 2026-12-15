// Station route ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { stationRouteImagesFolder, MAX_STATION_ROUTE_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getStationById } from "../station/station.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  createStationRoute as saveStationRoute,
  deleteStationRouteById,
  findStationRouteById,
  countRoutesByStationId,
  findAllStationRoutes,
  findRoutesPageByStationId,
  findLastRouteOfStation,
  updateSortOrderById,
  findRoutesByStationId,
  deleteRoutesByStationId,
  updateStationRouteById,
} from "./stationRoute.repository.js";
import {
  StationRouteInput,
  StationRoutesPageResponse,
  StationRouteRecord,
  StationRouteResponse,
  StationRouteUpdateInput,
  ReorderStationRoutesInput,
} from "./stationRoute.types.js";

// Database wali route ko frontend ke format me badalta hai
function toStationRouteResponse(route: StationRouteRecord): StationRouteResponse {
  // Purani routes me images nahi hoti, to khali list
  const imageFileNames = route.imageFileNames ?? [];
  const images = imageFileNames.map((fileName) => {
    return { fileName: fileName, url: "/uploads/station-routes/" + fileName };
  });

  return {
    id: route._id.toString(),
    stationId: route.stationId.toString(),
    name: route.name,
    description: route.description,
    address: route.address,
    prices: route.prices.map((item) => ({ vehicleId: item.vehicleId, price: item.price })),
    images: images,
  };
}

// Disk se images delete karta hai (file names ki list do)
async function deleteImageFiles(fileNames: string[]): Promise<void> {
  for (const fileName of fileNames) {
    await deleteFile(path.join(stationRouteImagesFolder, fileName));
  }
}

// Station mojood honi chahiye, har price ki vehicle mojood ho, aur ek vehicle ki price do baar nahi
async function checkRouteInput(input: StationRouteInput): Promise<void> {
  // Station na mile to yeh khud 404 "Station not found" phenkta hai
  await getStationById(input.stationId);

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

// Saari routes (sab stations ki)
export async function getAllStationRoutes(): Promise<StationRouteResponse[]> {
  const routes = await findAllStationRoutes();
  return routes.map((route) => toStationRouteResponse(route as unknown as StationRouteRecord));
}

// Ek station ki saari routes
export async function getRoutesOfStation(stationId: string): Promise<StationRouteResponse[]> {
  if (!isValidObjectId(stationId)) {
    return [];
  }
  const routes = await findRoutesByStationId(stationId);
  return routes.map((route) => toStationRouteResponse(route as unknown as StationRouteRecord));
}

// Ek station ki routes ka ek page (page 1 se shuru hota hai)
export async function getRoutesPageOfStation(
  stationId: string,
  pageText: unknown,
  limitText: unknown
): Promise<StationRoutesPageResponse> {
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

  if (!isValidObjectId(stationId)) {
    return { items: [], total: 0, page: 1, limit: limit, totalPages: 1 };
  }

  const total = await countRoutesByStationId(stationId);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  // Aakhri page se aage maanga ho to aakhri page do
  if (page > totalPages) {
    page = totalPages;
  }

  const routes = await findRoutesPageByStationId(stationId, (page - 1) * limit, limit);
  const items = routes.map((route) => toStationRouteResponse(route as unknown as StationRouteRecord));
  return { items: items, total: total, page: page, limit: limit, totalPages: totalPages };
}

// Ek route us ki id se (na mile to 404)
export async function getStationRouteById(id: string): Promise<StationRouteResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const route = await findStationRouteById(id);
  if (!route) {
    throw new AppError("Route not found", 404);
  }

  return toStationRouteResponse(route as unknown as StationRouteRecord);
}

// Nayi route banao. newImageFileNames wo images hain jo multer ne save kar di hain
export async function createStationRoute(
  input: StationRouteInput,
  newImageFileNames: string[]
): Promise<StationRouteResponse> {
  try {
    await checkRouteInput(input);
    // Nayi route station ki routes me sab se aakhir me aati hai
    const lastRoute = await findLastRouteOfStation(input.stationId);
    let sortOrder = 0;
    if (lastRoute) {
      sortOrder = (lastRoute.sortOrder ?? 0) + 1;
    }
    const route = await saveStationRoute({ ...input, imageFileNames: newImageFileNames, sortOrder: sortOrder });
    return toStationRouteResponse(route.toObject() as unknown as StationRouteRecord);
  } catch (error) {
    // Route save nahi hui to upload ho chuki images disk par bekaar na padi rahein
    await deleteImageFiles(newImageFileNames);
    throw error;
  }
}

// Route edit karo: kuch purani images hatao, nayi jodo (total MAX_STATION_ROUTE_IMAGES se zyada nahi)
export async function updateStationRoute(
  id: string,
  input: StationRouteUpdateInput,
  newImageFileNames: string[]
): Promise<StationRouteResponse> {
  if (!isValidObjectId(id)) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  const existingRoute = await findStationRouteById(id);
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
  if (allFileNames.length > MAX_STATION_ROUTE_IMAGES) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("A route can have up to " + MAX_STATION_ROUTE_IMAGES + " images", 400);
  }

  const updatedRoute = await updateStationRouteById(id, {
    stationId: input.stationId,
    name: input.name,
    description: input.description,
    address: input.address,
    prices: input.prices,
    imageFileNames: allFileNames,
  });
  if (!updatedRoute) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  await deleteImageFiles(removedFileNames);
  return toStationRouteResponse(updatedRoute as unknown as StationRouteRecord);
}

// Ek station ki routes ki nayi tarteeb save karo.
// routeIds sirf ek page ki routes ho sakti hain: wo usi jagah (slots) me nayi tarteeb se baithti hain jo pehle unke paas thi
export async function reorderStationRoutes(input: ReorderStationRoutesInput): Promise<void> {
  const allRoutes = await getRoutesOfStation(input.stationId);
  const allRouteIds = allRoutes.map((route) => route.id);

  // Har id is station ki apni route ki honi chahiye
  const slots: number[] = [];
  for (const routeId of input.routeIds) {
    const slot = allRouteIds.indexOf(routeId);
    if (slot === -1) {
      throw new AppError("One of the routes does not belong to this station. Reload the page and try again.", 400);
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
export async function deleteStationRoute(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const deletedRoute = await deleteStationRouteById(id);
  if (!deletedRoute) {
    throw new AppError("Route not found", 404);
  }

  await deleteImageFiles(deletedRoute.imageFileNames ?? []);
}

// Station delete hone par us ki saari routes (aur un ki images) hata deta hai (station service isko call karti hai)
export async function deleteRoutesOfStation(stationId: string): Promise<void> {
  const routes = await findRoutesByStationId(stationId);
  for (const route of routes) {
    await deleteImageFiles(route.imageFileNames ?? []);
  }
  await deleteRoutesByStationId(stationId);
}
