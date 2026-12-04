// Purane stations ka address, description aur prices ko ek route me badal deta hai.
// Chalane ka tareeqa: npm run migrate:station-routes   (sirf ek baar chalana hai)
// Har purani station ke liye ek route banta hai, phir station se purani fields hat jaati hain.
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { Station } from "../modules/station/station.model.js";
import { StationRoute } from "../modules/stationRoute/stationRoute.model.js";

async function moveStationDataToRoutes() {
  await mongoose.connect(env.mongoUri);

  // lean() se database ki asli fields milti hain (naye schema me address/prices nahi, isliye raw collection use hota hai)
  const oldStations = await Station.collection.find({ address: { $exists: true } }).toArray();
  console.log(oldStations.length + " stations me purana data mila");

  for (const oldStation of oldStations) {
    // Agar is script ko dobara chalaya jaye to isi station ki route dobara na bane
    const alreadyMoved = await StationRoute.exists({ stationId: oldStation._id });
    if (!alreadyMoved) {
      await StationRoute.create({
        stationId: oldStation._id,
        name: oldStation.name + " transfer",
        description: oldStation.description ?? "",
        address: oldStation.address,
        prices: oldStation.prices ?? [],
      });
      console.log('Route ban gaya: "' + oldStation.name + ' transfer"');
    }

    await Station.collection.updateOne(
      { _id: oldStation._id },
      { $unset: { address: "", description: "", prices: "" } }
    );
  }

  console.log("Kaam poora hua");
  await mongoose.disconnect();
}

moveStationDataToRoutes();
