// Developer account banata hai. Chalane ka tareeqa: npm run seed:developer
// Neeche DEVELOPER_PASSWORD me apna password likho, phir command chalao.
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { createAdmin, findAdminByEmail } from "../modules/admin/admin.repository.js";

const SALT_ROUNDS = 10;

const DEVELOPER_NAME = "Usman";
const DEVELOPER_EMAIL = "usman@elitelondonrides.co.uk";
const DEVELOPER_PASSWORD = "Usman@@Elite#99"; // <-- yahan password likho

async function seedDeveloper() {
  if (DEVELOPER_PASSWORD === "Usman@@Elite#99") {
    console.log("Pehle seedDeveloper.ts me DEVELOPER_PASSWORD set karo, phir dobara chalao");
    return;
  }

  await mongoose.connect(env.mongoUri);

  const existingDeveloper = await findAdminByEmail(DEVELOPER_EMAIL);
  if (existingDeveloper) {
    console.log(`Developer "${DEVELOPER_EMAIL}" pehle se mojood hai`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(DEVELOPER_PASSWORD, SALT_ROUNDS);
  await createAdmin({ name: DEVELOPER_NAME, email: DEVELOPER_EMAIL, passwordHash });

  console.log(`Developer "${DEVELOPER_EMAIL}" ban gaya`);
  await mongoose.disconnect();
}

seedDeveloper();
