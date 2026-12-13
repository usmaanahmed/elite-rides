// Customer ko booking confirmed ki email (PDF ke saath) bhejta hai
import nodemailer from "nodemailer";
import { env } from "../../config/env.js";
import { BookingResponse } from "../booking/booking.types.js";
import { COMPANY_NAME, CURRENCY_SYMBOL } from "../../config/company.js";
import { LOGO_PATH, hasLogo } from "./email.content.js";
import { createBookingPdf } from "./email.pdf.js";
import { createBookingEmailHtml, createBookingEmailText } from "./email.template.js";
import { EmailAttachment } from "./email.types.js";

// Email ke andar logo ki id (HTML me src="cid:elite-logo")
const LOGO_CID = "elite-logo";

// SMTP ki settings .env me hon tabhi email bheji ja sakti hai
function isEmailSetUp(): boolean {
  return env.smtpHost !== "" && env.emailFrom !== "";
}

// Quotation email: pickup 3 ghante se kam door ho to booking confirm nahi hoti, quotation jati hai.
// Customer ko bhi aur company ko bhi (PDF ke baghair). Fail ho to sirf log hota hai
export async function sendBookingQuotationEmail(booking: BookingResponse): Promise<void> {
  if (!isEmailSetUp()) {
    console.log("Email is not set up (SMTP_HOST / EMAIL_FROM missing), so no quotation email was sent for " + booking.bookingNumber);
    return;
  }

  try {
    const companyName = COMPANY_NAME;
    const currency = CURRENCY_SYMBOL;

    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: env.smtpUser !== "" ? { user: env.smtpUser, pass: env.smtpPassword } : undefined,
    });

    let logoCid = "";
    const attachments: EmailAttachment[] = [];
    if (hasLogo()) {
      logoCid = LOGO_CID;
      attachments.push({ filename: "elite-logo.png", path: LOGO_PATH, cid: LOGO_CID });
    }

    const emailHtml = createBookingEmailHtml(booking, companyName, currency, logoCid);
    const emailText = createBookingEmailText(booking, companyName, currency);

    // Customer ko email
    if (booking.customer.email !== "") {
      await transporter.sendMail({
        from: env.emailFrom,
        to: booking.customer.email,
        subject: "Your quotation - " + booking.bookingNumber,
        text: emailText,
        html: emailHtml,
        attachments: attachments,
      });
    }

    // Company ko alag email. Fail ho to sirf log hota hai
    if (env.companyEmail !== "") {
      try {
        await transporter.sendMail({
          from: env.emailFrom,
          to: env.companyEmail,
          subject: "New quotation request - " + booking.bookingNumber,
          text: "Copy of the quotation sent to " + booking.customer.email + ". Please review it in the admin panel.\n\n" + emailText,
          html: emailHtml,
          attachments: attachments,
        });
      } catch (error) {
        console.log("Could not send company quotation copy for " + booking.bookingNumber, error);
      }
    }
  } catch (error) {
    console.log("Could not send quotation email for " + booking.bookingNumber, error);
  }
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
    const companyName = COMPANY_NAME;
    const currency = CURRENCY_SYMBOL;
    const pdf = await createBookingPdf(booking, companyName, currency);

    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: env.smtpUser !== "" ? { user: env.smtpUser, pass: env.smtpPassword } : undefined,
    });

    // Logo email ke andar (inline) jata hai, PDF attachment ke taur par
    let logoCid = "";
    const attachments: EmailAttachment[] = [
      { filename: "booking-" + booking.bookingNumber + ".pdf", content: pdf },
    ];
    if (hasLogo()) {
      logoCid = LOGO_CID;
      attachments.push({ filename: "elite-logo.png", path: LOGO_PATH, cid: LOGO_CID });
    }

    const emailHtml = createBookingEmailHtml(booking, companyName, currency, logoCid);
    const emailText = createBookingEmailText(booking, companyName, currency);

    // Customer ko email
    await transporter.sendMail({
      from: env.emailFrom,
      to: booking.customer.email,
      subject: "Booking confirmed - " + booking.bookingNumber,
      text: emailText,
      html: emailHtml,
      attachments: attachments,
    });

    // Company ko alag email (wahi PDF). Fail ho to sirf log hota hai
    if (env.companyEmail !== "") {
      try {
        await transporter.sendMail({
          from: env.emailFrom,
          to: env.companyEmail,
          subject: "New confirmed booking - " + booking.bookingNumber,
          text: "Copy of the confirmation sent to " + booking.customer.email + ".\n\n" + emailText,
          html: emailHtml,
          attachments: attachments,
        });
      } catch (error) {
        console.log("Could not send company copy for " + booking.bookingNumber, error);
      }
    }
  } catch (error) {
    console.log("Could not send confirmation email for " + booking.bookingNumber, error);
  }
}
