// City route ki business logic
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { getCityById } from "../city/city.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  createCityRoute as saveCityRoute,
  deleteCityRouteById,
  deleteRoutesByCityId,
  findAllCityRoutes,
  findCityRouteById,
  updateCityRouteById,
} from "./cityRoute.repository.js";
import { CityRouteInput, CityRouteRecord, CityRouteResponse } from "./cityRoute.types.js";

// Database wali route ko frontend ke format me badalta hai
function toCityRouteResponse(route: CityRouteRecord): CityRouteResponse {
  return {
    id: route._id.toString(),
    cityId: route.cityId.toString(),
    name: route.name,
    address: route.address,
    prices: route.prices.map((item) => ({ vehicleId: item.vehicleId, price: item.price })),
  };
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

// Nayi route banao
export async function createCityRoute(input: CityRouteInput): Promise<CityRouteResponse> {
  await checkRouteInput(input);
  const route = await saveCityRoute(input);
  return toCityRouteResponse(route.toObject() as unknown as CityRouteRecord);
}

// Route edit karo
export async function updateCityRoute(id: string, input: CityRouteInput): Promise<CityRouteResponse> {
  // Pehle route mojood honi chahiye (na ho to 404)
  await getCityRouteById(id);
  await checkRouteInput(input);

  const updatedRoute = await updateCityRouteById(id, input);
  if (!updatedRoute) {
    throw new AppError("Route not found", 404);
  }

  return toCityRouteResponse(updatedRoute as unknown as CityRouteRecord);
}

// Route delete karo
export async function deleteCityRoute(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Route not found", 404);
  }

  const deletedRoute = await deleteCityRouteById(id);
  if (!deletedRoute) {
    throw new AppError("Route not found", 404);
  }
}

// City delete hone par us ki saari routes hata deta hai (city service isko call karti hai)
export async function deleteRoutesOfCity(cityId: string): Promise<void> {
  await deleteRoutesByCityId(cityId);
}
