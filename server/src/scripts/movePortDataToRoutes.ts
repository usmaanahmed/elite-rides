// Purane ports ka address, description aur prices ko ek route me badal deta hai.
// Chalane ka tareeqa: npm run migrate:port-routes   (sirf ek baar chalana hai)
// Har purani port ke liye ek route banta hai, phir port se purani fields hat jaati hain.
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { Port } from "../modules/port/port.model.js";
import { PortRoute } from "../modules/portRoute/portRoute.model.js";

async function movePortDataToRoutes() {
  await mongoose.connect(env.mongoUri);

  // lean() se database ki asli fields milti hain (naye schema me address/prices nahi, isliye raw collection use hota hai)
  const oldPorts = await Port.collection.find({ address: { $exists: true } }).toArray();
  console.log(oldPorts.length + " ports me purana data mila");

  for (const oldPort of oldPorts) {
    // Agar is script ko dobara chalaya jaye to isi port ki route dobara na bane
    const alreadyMoved = await PortRoute.exists({ portId: oldPort._id });
    if (!alreadyMoved) {
      await PortRoute.create({
        portId: oldPort._id,
        name: oldPort.name + " transfer",
        description: oldPort.description ?? "",
        address: oldPort.address,
        prices: oldPort.prices ?? [],
      });
      console.log('Route ban gaya: "' + oldPort.name + ' transfer"');
    }

    await Port.collection.updateOne(
      { _id: oldPort._id },
      { $unset: { address: "", description: "", prices: "" } }
    );
  }

  console.log("Kaam poora hua");
  await mongoose.disconnect();
}

movePortDataToRoutes();
