// Driver form ke input ko check karne wali Zod rules
import { z } from "zod";
import { DRIVER_LANGUAGES } from "./driver.types.js";

// Form multipart se aata hai, is liye languages JSON text ban kar aati hain, e.g. '["English","Urdu"]'
function readLanguagesText(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export const driverSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(100, "Name must be 100 characters or fewer"),
    phone: z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, "Enter a valid phone number"),
    pin: z.string().regex(/^[0-9]{6}$/, "PIN must be exactly 6 digits"),
    confirmPin: z.string(),
    // Email optional hai: khali string ya sahi email
    email: z.union([z.literal(""), z.email("Enter a valid email address")]),
    city: z.string().trim().min(1, "Select your city").max(100, "City must be 100 characters or fewer"),
    preferredLanguage: z.enum(DRIVER_LANGUAGES, { message: "Select your preferred language" }),
    languages: z.preprocess(readLanguagesText, z.array(z.enum(DRIVER_LANGUAGES)).min(1, "Select at least one language")),
    areaName: z.string().trim().min(2, "Enter your area name").max(100, "Area name must be 100 characters or fewer"),
    postcode: z.string().trim().min(3, "Enter your postcode").max(10, "Postcode must be 10 characters or fewer"),
    address: z.string().trim().min(5, "Enter your address").max(300, "Address must be 300 characters or fewer"),

    vehicleType: z.string().trim().min(1, "Select your vehicle type"),
    vehicleMakeModel: z.string().trim().min(2, "Enter your vehicle make and model").max(100, "Make and model must be 100 characters or fewer"),
    vehicleColour: z.string().trim().min(2, "Enter your vehicle colour").max(30, "Colour must be 30 characters or fewer"),
    vehicleYear: z.string().trim().regex(/^(19|20)[0-9]{2}$/, "Enter a valid year, e.g. 2020"),
    registrationNumber: z.string().trim().min(2, "Enter your registration number").max(10, "Registration number must be 10 characters or fewer"),
    licenceNumber: z.string().trim().min(5, "Enter your driving licence number").max(20, "Licence number must be 20 characters or fewer"),
  })
  .refine((values) => values.pin === values.confirmPin, {
    message: "PINs do not match",
    path: ["confirmPin"],
  });
