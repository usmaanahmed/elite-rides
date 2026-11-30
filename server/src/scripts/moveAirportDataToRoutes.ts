// Purane airports ka address, description aur prices ko ek route me badal deta hai.
// Chalane ka tareeqa: npm run migrate:airport-routes   (sirf ek baar chalana hai)
// Har purani airport ke liye ek route banta hai, phir airport se purani fields hat jaati hain.
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { Airport } from "../modules/airport/airport.model.js";
import { AirportRoute } from "../modules/airportRoute/airportRoute.model.js";

async function moveAirportDataToRoutes() {
  await mongoose.connect(env.mongoUri);

  // lean() se database ki asli fields milti hain (naye schema me address/prices nahi, isliye raw collection use hota hai)
  const oldAirports = await Airport.collection.find({ address: { $exists: true } }).toArray();
  console.log(oldAirports.length + " airports me purana data mila");

  for (const oldAirport of oldAirports) {
    // Agar is script ko dobara chalaya jaye to isi airport ki route dobara na bane
    const alreadyMoved = await AirportRoute.exists({ airportId: oldAirport._id });
    if (!alreadyMoved) {
      await AirportRoute.create({
        airportId: oldAirport._id,
        name: oldAirport.name + " transfer",
        description: oldAirport.description ?? "",
        address: oldAirport.address,
        prices: oldAirport.prices ?? [],
      });
      console.log('Route ban gaya: "' + oldAirport.name + ' transfer"');
    }

    await Airport.collection.updateOne(
      { _id: oldAirport._id },
      { $unset: { address: "", description: "", prices: "" } }
    );
  }

  console.log("Kaam poora hua");
  await mongoose.disconnect();
}

moveAirportDataToRoutes();
