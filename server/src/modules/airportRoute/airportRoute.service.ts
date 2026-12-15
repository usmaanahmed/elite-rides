// Airport route ki business logic
import { isValidObjectId } from "mongoose";
import path from "path";
import { airportRouteImagesFolder, MAX_AIRPORT_ROUTE_IMAGES } from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { deleteFile } from "../../utils/deleteFile.js";
import { getAirportById } from "../airport/airport.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  createAirportRoute as saveAirportRoute,
  deleteAirportRouteById,
  findAirportRouteById,
  findAllAirportRoutes,
  findLastRouteOfAirport,
  updateSortOrderById,
  findRoutesByAirportId,
  deleteRoutesByAirportId,
  updateAirportRouteById,
} from "./airportRoute.repository.js";
import {
  AirportRouteInput,
  AirportRouteRecord,
  AirportRouteResponse,
  AirportRouteUpdateInput,
  ReorderAirportRoutesInput,
} from "./airportRoute.types.js";

// Database wali route ko frontend ke format me badalta hai
function toAirportRouteResponse(route: AirportRouteRecord): AirportRouteResponse {
  // Purani routes me images nahi hoti, to khali list
  const imageFileNames = route.imageFileNames ?? [];
  const images = imageFileNames.map((fileName) => {
    return { fileName: fileName, url: "/uploads/airport-routes/" + fileName };
  });

  return {
    id: route._id.toString(),
    airportId: route.airportId.toString(),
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
    await deleteFile(path.join(airportRouteImagesFolder, fileName));
  }
}

// Airport mojood honi chahiye, har price ki vehicle mojood ho, aur ek vehicle ki price do baar nahi
async function checkRouteInput(input: AirportRouteInput): Promise<void> {
  // Airport na mile to yeh khud 404 "Airport not found" phenkta hai
  await getAirportById(input.airportId);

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

// Saari routes (sab airports ki)
export async function getAllAirportRoutes(): Promise<AirportRouteResponse[]> {
  const routes = await findAllAirportRoutes();
  return routes.map((route) => toAirportRouteResponse(route as unknown as AirportRouteRecord));
}

// Ek airport ki saari routes
export async function getRoutesOfAirport(airportId: string): Promise<AirportRouteResponse[]> {
  if (!isValidObjectId(airportId)) {
    return [];
  }
  const routes = await findRoutesByAirportId(airportId);
  return routes.map((route) => toAirportRouteResponse(route as unknown as AirportRouteRecord));
}

// Ek route us ki id se (na mile to 404)
export async function getAirportRouteById(id: string): Promise<AirportRouteResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const route = await findAirportRouteById(id);
  if (!route) {
    throw new AppError("Route not found", 404);
  }

  return toAirportRouteResponse(route as unknown as AirportRouteRecord);
}

// Nayi route banao. newImageFileNames wo images hain jo multer ne save kar di hain
export async function createAirportRoute(
  input: AirportRouteInput,
  newImageFileNames: string[]
): Promise<AirportRouteResponse> {
  try {
    await checkRouteInput(input);
    // Nayi route airport ki routes me sab se aakhir me aati hai
    const lastRoute = await findLastRouteOfAirport(input.airportId);
    let sortOrder = 0;
    if (lastRoute) {
      sortOrder = (lastRoute.sortOrder ?? 0) + 1;
    }
    const route = await saveAirportRoute({ ...input, imageFileNames: newImageFileNames, sortOrder: sortOrder });
    return toAirportRouteResponse(route.toObject() as unknown as AirportRouteRecord);
  } catch (error) {
    // Route save nahi hui to upload ho chuki images disk par bekaar na padi rahein
    await deleteImageFiles(newImageFileNames);
    throw error;
  }
}

// Route edit karo: kuch purani images hatao, nayi jodo (total MAX_AIRPORT_ROUTE_IMAGES se zyada nahi)
export async function updateAirportRoute(
  id: string,
  input: AirportRouteUpdateInput,
  newImageFileNames: string[]
): Promise<AirportRouteResponse> {
  if (!isValidObjectId(id)) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("Route not found", 404);
  }

  const existingRoute = await findAirportRouteById(id);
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
  if (allFileNames.length > MAX_AIRPORT_ROUTE_IMAGES) {
    await deleteImageFiles(newImageFileNames);
    throw new AppError("A route can have up to " + MAX_AIRPORT_ROUTE_IMAGES + " images", 400);
  }

  const updatedRoute = await updateAirportRouteById(id, {
    airportId: input.airportId,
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
  return toAirportRouteResponse(updatedRoute as unknown as AirportRouteRecord);
}

// Ek airport ki routes ki nayi tarteeb save karo (routeIds me pehli id sab se upar)
export async function reorderAirportRoutes(input: ReorderAirportRoutesInput): Promise<void> {
  const routes = await getRoutesOfAirport(input.airportId);

  // Har id is airport ki apni route ki honi chahiye
  for (const routeId of input.routeIds) {
    const belongsToAirport = routes.some((route) => route.id === routeId);
    if (!belongsToAirport) {
      throw new AppError("One of the routes does not belong to this airport. Reload the page and try again.", 400);
    }
  }

  for (let index = 0; index < input.routeIds.length; index++) {
    await updateSortOrderById(input.routeIds[index], index);
  }
}

// Route aur us ki saari images delete karo
export async function deleteAirportRoute(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const deletedRoute = await deleteAirportRouteById(id);
  if (!deletedRoute) {
    throw new AppError("Route not found", 404);
  }

  await deleteImageFiles(deletedRoute.imageFileNames ?? []);
}

// Airport delete hone par us ki saari routes (aur un ki images) hata deta hai (airport service isko call karti hai)
export async function deleteRoutesOfAirport(airportId: string): Promise<void> {
  const routes = await findRoutesByAirportId(airportId);
  for (const route of routes) {
    await deleteImageFiles(route.imageFileNames ?? []);
  }
  await deleteRoutesByAirportId(airportId);
}
