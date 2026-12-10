// Customer ko booking confirmed ki email (PDF ke saath) bhejta hai
import nodemailer from "nodemailer";
import { env } from "../../config/env.js";
import { BookingResponse } from "../booking/booking.types.js";
import { getSettings } from "../setting/setting.service.js";
import { createBookingPdf } from "./email.pdf.js";

// SMTP ki settings .env me hon tabhi email bheji ja sakti hai
function isEmailSetUp(): boolean {
  return env.smtpHost !== "" && env.emailFrom !== "";
}

// Booking confirmed email. Fail ho to sirf log hota hai, booking par asar nahi parta
export async function sendBookingConfirmedEmail(booking: BookingResponse): Promise<void> {
  if (!isEmailSetUp()) {
    console.log("Email is not set up (SMTP_HOST / EMAIL_FROM missing), so no email was sent for " + booking.bookingNumber);
    return;
  }
  if (booking.customer.email === "") {
    return;
  }

  try {
    const settings = await getSettings();
    const companyName = settings.office.companyName;
    const pdf = await createBookingPdf(booking, companyName, settings.office.currency);

    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: env.smtpUser !== "" ? { user: env.smtpUser, pass: env.smtpPassword } : undefined,
    });

    await transporter.sendMail({
      from: env.emailFrom,
      to: booking.customer.email,
      // Company ko bhi wahi email (PDF ke saath) jati hai, customer ko nazar nahi aata
      bcc: env.smtpUser !== "" ? env.smtpUser : undefined,
      subject: "Booking confirmed - " + booking.bookingNumber,
      text:
        "Hello " + booking.customer.name + ",\n\n" +
        "Your booking " + booking.bookingNumber + " is confirmed.\n" +
        "Pickup: " + booking.pickup + " on " + booking.pickupDate + " at " + booking.pickupTime + ".\n\n" +
        "Your booking details are attached as a PDF.\n\n" +
        "Thank you,\n" + companyName,
      attachments: [{ filename: "booking-" + booking.bookingNumber + ".pdf", content: pdf }],
    });
  } catch (error) {
    console.log("Could not send confirmation email for " + booking.bookingNumber, error);
  }
}
