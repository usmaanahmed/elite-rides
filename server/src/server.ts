// Server start karne ki file: pehle database connect, phir server on
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { startLiveVisitorHistory } from "./modules/analytics/analytics.service.js";

async function startServer() {
  await connectDB();
  // Har minute "kitne log online hain" yaad rakhna shuru karo (admin ke live chart ke liye)
  startLiveVisitorHistory();
  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

startServer();
