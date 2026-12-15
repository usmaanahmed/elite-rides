// Port route ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { portRouteImagesFolder, MAX_PORT_ROUTE_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getPortById } from "../port/port.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  createPortRoute as savePortRoute,
  deletePortRouteById,
  findPortRouteById,
  countRoutesByPortId,
  findAllPortRoutes,
  findRoutesPageByPortId,
  findLastRouteOfPort,
  updateSortOrderById,
  findRoutesByPortId,
  deleteRoutesByPortId,
  updatePortRouteById,
} from "./portRoute.repository.js";
import {
  PortRouteInput,
  PortRoutesPageResponse,
  PortRouteRecord,
  PortRouteResponse,
  PortRouteUpdateInput,
  ReorderPortRoutesInput,
} from "./portRoute.types.js";

// Database wali route ko frontend ke format me badalta hai
function toPortRouteResponse(route: PortRouteRecord): PortRouteResponse {
  // Purani routes me images nahi hoti, to khali list
  const imageFileNames = route.imageFileNames ?? [];
  const images = imageFileNames.map((fileName) => {
    return { fileName: fileName, url: "/uploads/port-routes/" + fileName };
  });

  return {
    id: route._id.toString(),
    portId: route.portId.toString(),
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
    await deleteFile(path.join(portRouteImagesFolder, fileName));
  }
}

// Port mojood honi chahiye, har price ki vehicle mojood ho, aur ek vehicle ki price do baar nahi
async function checkRouteInput(input: PortRouteInput): Promise<void> {
  // Port na mile to yeh khud 404 "Port not found" phenkta hai
  await getPortById(input.portId);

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

// Saari routes (sab ports ki)
export async function getAllPortRoutes(): Promise<PortRouteResponse[]> {
  const routes = await findAllPortRoutes();
  return routes.map((route) => toPortRouteResponse(route as unknown as PortRouteRecord));
}

// Ek port ki saari routes
export async function getRoutesOfPort(portId: string): Promise<PortRouteResponse[]> {
  if (!isValidObjectId(portId)) {
    return [];
  }
  const routes = await findRoutesByPortId(portId);
  return routes.map((route) => toPortRouteResponse(route as unknown as PortRouteRecord));
}

// Ek port ki routes ka ek page (page 1 se shuru hota hai)
export async function getRoutesPageOfPort(
  portId: string,
  pageText: unknown,
  limitText: unknown
): Promise<PortRoutesPageResponse> {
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

  if (!isValidObjectId(portId)) {
    return { items: [], total: 0, page: 1, limit: limit, totalPages: 1 };
  }

  const total = await countRoutesByPortId(portId);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  // Aakhri page se aage maanga ho to aakhri page do
  if (page > totalPages) {
    page = totalPages;
  }

  const routes = await findRoutesPageByPortId(portId, (page - 1) * limit, limit);
  const items = routes.map((route) => toPortRouteResponse(route as unknown as PortRouteRecord));
  return { items: items, total: total, page: page, limit: limit, totalPages: totalPages };
}

// Ek route us ki id se (na mile to 404)
export async function getPortRouteById(id: string): Promise<PortRouteResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const route = await findPortRouteById(id);
  if (!route) {
    throw new AppError("Route not found", 404);
  }

  return toPortRouteResponse(route as unknown as PortRouteRecord);
}

// Nayi route banao. newImageFileNames wo images hain jo multer ne save kar di hain
export async function createPortRoute(
  input: PortRouteInput,
  newImageFileNames: string[]
): Promise<PortRouteResponse> {
  try {
    await checkRouteInput(input);
    // Nayi route port ki routes me sab se aakhir me aati hai
    const lastRoute = await findLastRouteOfPort(input.portId);
    let sortOrder = 0;
    if (lastRoute) {
      sortOrder = (lastRoute.sortOrder ?? 0) + 1;
    }
    const route = await savePortRoute({ ...input, imageFileNames: newImageFileNames, sortOrder: sortOrder });
    return toPortRouteResponse(route.toObject() as unknown as PortRouteRecord);
  } catch (error) {
    // Route save nahi hui to upload ho chuki images disk par bekaar na padi rahein
    await deleteImageFiles(newImageFileNames);
    throw error;
  }
}

// Route edit karo: kuch purani images hatao, nayi jodo (total MAX_PORT_ROUTE_IMAGES se zyada nahi)
export async function updatePortRoute(
  id: string,
  input: PortRouteUpdateInput,
  newImageFileNames: string[]
): Promise<PortRouteResponse> {
  if (!isValidObjectId(id)) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  const existingRoute = await findPortRouteById(id);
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
  if (allFileNames.length > MAX_PORT_ROUTE_IMAGES) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("A route can have up to " + MAX_PORT_ROUTE_IMAGES + " images", 400);
  }

  const updatedRoute = await updatePortRouteById(id, {
    portId: input.portId,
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
  return toPortRouteResponse(updatedRoute as unknown as PortRouteRecord);
}

// Ek port ki routes ki nayi tarteeb save karo.
// routeIds sirf ek page ki routes ho sakti hain: wo usi jagah (slots) me nayi tarteeb se baithti hain jo pehle unke paas thi
export async function reorderPortRoutes(input: ReorderPortRoutesInput): Promise<void> {
  const allRoutes = await getRoutesOfPort(input.portId);
  const allRouteIds = allRoutes.map((route) => route.id);

  // Har id is port ki apni route ki honi chahiye
  const slots: number[] = [];
  for (const routeId of input.routeIds) {
    const slot = allRouteIds.indexOf(routeId);
    if (slot === -1) {
      throw new AppError("One of the routes does not belong to this port. Reload the page and try again.", 400);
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
export async function deletePortRoute(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const deletedRoute = await deletePortRouteById(id);
  if (!deletedRoute) {
    throw new AppError("Route not found", 404);
  }

  await deleteImageFiles(deletedRoute.imageFileNames ?? []);
}

// Port delete hone par us ki saari routes (aur un ki images) hata deta hai (port service isko call karti hai)
export async function deleteRoutesOfPort(portId: string): Promise<void> {
  const routes = await findRoutesByPortId(portId);
  for (const route of routes) {
    await deleteImageFiles(route.imageFileNames ?? []);
  }
  await deleteRoutesByPortId(portId);
}
