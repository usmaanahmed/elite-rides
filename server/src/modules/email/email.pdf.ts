// Booking ki details ka PDF banata hai (confirmation email ke saath jata hai)
import PDFDocument from "pdfkit";
import { BookingResponse } from "../booking/booking.types.js";

// Ek line likhta hai: "Label: value"
function writeDetailLine(doc: PDFKit.PDFDocument, label: string, value: string) {
  doc.font("Helvetica-Bold").text(label + ": ", { continued: true });
  doc.font("Helvetica").text(value);
}

// "2026-12-09" + "14:30" ko ek line me jorta hai
function getPickupText(booking: BookingResponse): string {
  return booking.pickupDate + " at " + booking.pickupTime;
}

// Booking se PDF bana kar Buffer (file ka data) wapas karta hai
export function createBookingPdf(booking: BookingResponse, companyName: string, currency: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.font("Helvetica-Bold").fontSize(20).text(companyName);
    doc.moveDown(0.3);
    doc.fontSize(14).text("Booking Confirmation");
    doc.moveDown();

    doc.fontSize(11);
    writeDetailLine(doc, "Booking number", booking.bookingNumber);
    writeDetailLine(doc, "Customer", booking.customer.name);
    writeDetailLine(doc, "Phone", booking.customer.phone);
    doc.moveDown();

    if (booking.tripType === "tour") {
      writeDetailLine(doc, "Tour", booking.tourName);
    }
    writeDetailLine(doc, "Pickup", booking.pickup);
    for (const stop of booking.via) {
      writeDetailLine(doc, "Via", stop);
    }
    if (booking.dropoff !== "") {
      writeDetailLine(doc, "Drop-off", booking.dropoff);
    }
    writeDetailLine(doc, "Pickup date and time", getPickupText(booking));
    if (booking.returnDate !== "") {
      writeDetailLine(doc, "Return", booking.returnDate + " at " + booking.returnTime);
    }
    if (booking.distanceMiles > 0) {
      writeDetailLine(doc, "Distance", booking.distanceMiles + " miles");
    }
    writeDetailLine(doc, "Vehicle", booking.vehicleName);
    writeDetailLine(doc, "Passengers", String(booking.passengers));
    writeDetailLine(doc, "Luggage", String(booking.luggage));
    if (booking.flightNo !== "") {
      writeDetailLine(doc, "Flight number", booking.flightNo);
    }
    doc.moveDown();

    doc.font("Helvetica-Bold").fontSize(13).text("Price");
    doc.fontSize(11);
    for (const line of booking.priceLines) {
      doc.font("Helvetica").text(line.label + ": " + currency + line.amount.toFixed(2));
    }
    doc.moveDown(0.5);
    writeDetailLine(doc, "Total", currency + booking.total.toFixed(2));
    writeDetailLine(doc, "Paid", currency + booking.amountPaid.toFixed(2));
    writeDetailLine(doc, "Balance due", currency + booking.balanceDue.toFixed(2));

    doc.end();
  });
}
