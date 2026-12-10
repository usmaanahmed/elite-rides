// Booking confirmation ka premium PDF banata hai (confirmation email ke saath jata hai).
// Design email jaisa hai: dark header + logo, orange accent, sections, dark footer.
import PDFDocument from "pdfkit";
import { BookingResponse } from "../booking/booking.types.js";
import {
  BRAND_COLORS,
  COMPANY_INFO,
  LOGO_PATH,
  PICKUP_INSTRUCTIONS,
  formatMoney,
  formatPickupTime,
  formatTravelDate,
  getJourneySection,
  getPassengerSection,
  getPriceRows,
  getReferenceFields,
  getVehicleSection,
  hasLogo,
} from "./email.content.js";
import { DetailField, DetailSection } from "./email.types.js";

// A4 page ka size (points me) aur layout ki jagah
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const HEADER_HEIGHT = 100;
const FOOTER_HEIGHT = 74;
// Content is line se neeche nahi jata (footer ke liye jagah)
const CONTENT_BOTTOM = PAGE_HEIGHT - FOOTER_HEIGHT - 20;
const COLUMN_GAP = 16;
const FOOTER_TEXT_GREY = "#9aa0ab";

// Agar itni jagah nahi bachi to naya page shuru karta hai aur naya y deta hai
function ensureSpace(doc: PDFKit.PDFDocument, y: number, height: number): number {
  if (y + height > CONTENT_BOTTOM) {
    doc.addPage();
    return MARGIN;
  }
  return y;
}

// Upar ka dark header: logo, company ka naam aur booking reference
function drawHeader(doc: PDFKit.PDFDocument, companyName: string, bookingNumber: string): void {
  doc.rect(0, 0, PAGE_WIDTH, HEADER_HEIGHT).fill(BRAND_COLORS.night);

  let textX = MARGIN;
  if (hasLogo()) {
    // Website jaisa: logo safed rounded box me
    doc.roundedRect(MARGIN, 18, 64, 64, 12).fill(BRAND_COLORS.white);
    doc.image(LOGO_PATH, MARGIN + 3, 21, { fit: [58, 58], align: "center", valign: "center" });
    textX = MARGIN + 80;
  }

  doc.font("Helvetica-Bold").fontSize(17).fillColor(BRAND_COLORS.white);
  doc.text(companyName.toUpperCase(), textX, 33, { characterSpacing: 2.5, lineBreak: false });
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor(BRAND_COLORS.accentBright);
  doc.text("BOOKING CONFIRMATION", textX, 57, { characterSpacing: 2.5, lineBreak: false });

  // Dayen taraf booking reference
  const rightBoxX = PAGE_WIDTH - MARGIN - 160;
  doc.font("Helvetica-Bold").fontSize(7).fillColor(FOOTER_TEXT_GREY);
  doc.text("BOOKING REFERENCE", rightBoxX, 35, { width: 160, align: "right", characterSpacing: 1.5 });
  doc.font("Helvetica-Bold").fontSize(15).fillColor(BRAND_COLORS.white);
  doc.text(bookingNumber, rightBoxX, 48, { width: 160, align: "right" });

  // Header ke neeche patli orange line
  doc.rect(0, HEADER_HEIGHT, PAGE_WIDTH, 4).fill(BRAND_COLORS.accent);
}

// "Booking confirmed" ka halka orange banner (tick ke saath)
function drawConfirmedBanner(doc: PDFKit.PDFDocument, booking: BookingResponse, y: number): number {
  const height = 52;
  doc.roundedRect(MARGIN, y, CONTENT_WIDTH, height, 12).fill(BRAND_COLORS.accentSoft);

  // Orange gol nishaan aur safed tick
  const circleX = MARGIN + 28;
  const circleY = y + height / 2;
  doc.circle(circleX, circleY, 13).fill(BRAND_COLORS.accent);
  doc.moveTo(circleX - 6, circleY).lineTo(circleX - 1.5, circleY + 4.5).lineTo(circleX + 6, circleY - 4);
  doc.lineWidth(2.2).strokeColor(BRAND_COLORS.white).stroke();

  const textX = MARGIN + 54;
  const textWidth = CONTENT_WIDTH - 70;
  const pickupWhen = formatTravelDate(booking.pickupDate) + " at " + formatPickupTime(booking.pickupTime);
  doc.font("Helvetica-Bold").fontSize(13).fillColor(BRAND_COLORS.ink);
  doc.text("Booking confirmed", textX, y + 11, { width: textWidth, lineBreak: false });
  doc.font("Helvetica").fontSize(9).fillColor(BRAND_COLORS.muted);
  doc.text("Thank you, " + booking.customer.name + ". Your ride is booked for " + pickupWhen + ".", textX, y + 29, {
    width: textWidth,
    height: 12,
    ellipsis: true,
  });

  return y + height;
}

// Upar ke chhote boxes: Reference ID, Payment method, Status, Distance
function drawReferenceBoxes(doc: PDFKit.PDFDocument, fields: DetailField[], y: number): number {
  const gap = 10;
  const height = 50;
  const boxWidth = (CONTENT_WIDTH - gap * (fields.length - 1)) / fields.length;

  let boxX = MARGIN;
  for (const field of fields) {
    doc.roundedRect(boxX, y, boxWidth, height, 10).lineWidth(0.8).fillAndStroke(BRAND_COLORS.surfaceMuted, BRAND_COLORS.line);
    doc.font("Helvetica-Bold").fontSize(6.8).fillColor(BRAND_COLORS.muted);
    doc.text(field.label.toUpperCase(), boxX + 12, y + 12, { width: boxWidth - 24, characterSpacing: 1, lineBreak: false });
    doc.font("Helvetica-Bold").fontSize(11).fillColor(BRAND_COLORS.ink);
    doc.text(field.value, boxX + 12, y + 26, { width: boxWidth - 24, height: 14, ellipsis: true });
    boxX = boxX + boxWidth + gap;
  }

  return y + height;
}

// Section ka heading: orange text, neeche patli line (shuru me orange)
function drawSectionTitle(doc: PDFKit.PDFDocument, title: string, x: number, y: number, width: number): number {
  doc.font("Helvetica-Bold").fontSize(8).fillColor(BRAND_COLORS.accentInk);
  doc.text(title.toUpperCase(), x, y, { width: width, characterSpacing: 1.8, lineBreak: false });
  doc.moveTo(x, y + 15).lineTo(x + width, y + 15).lineWidth(0.8).strokeColor(BRAND_COLORS.line).stroke();
  doc.moveTo(x, y + 15).lineTo(x + 30, y + 15).lineWidth(2).strokeColor(BRAND_COLORS.accent).stroke();
  return y + 26;
}

// Fields ko rows me baant'ta hai: har row me "columns" tak chhote fields, "wide" field akela
function groupFieldsIntoRows(fields: DetailField[], columns: number): DetailField[][] {
  const rows: DetailField[][] = [];
  let currentRow: DetailField[] = [];

  for (const field of fields) {
    if (field.wide) {
      // Pehle adhoori row band karo, phir wide field apni row me
      if (currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [];
      }
      rows.push([field]);
    } else {
      currentRow.push(field);
      if (currentRow.length === columns) {
        rows.push(currentRow);
        currentRow = [];
      }
    }
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }
  return rows;
}

// Ek field ki chaurai: wide ho to poori, warna ek column jitni
function getFieldWidth(field: DetailField, fullWidth: number, columns: number): number {
  if (field.wide) {
    return fullWidth;
  }
  return (fullWidth - COLUMN_GAP * (columns - 1)) / columns;
}

// Ek field (label + value) kitni unchi hogi
function measureField(doc: PDFKit.PDFDocument, field: DetailField, width: number): number {
  doc.font("Helvetica-Bold").fontSize(9.5);
  const valueHeight = doc.heightOfString(field.value, { width: width });
  return 10 + valueHeight + 9;
}

// Ek row ki unchai (row ke sab se lambe field jitni)
function measureRow(doc: PDFKit.PDFDocument, row: DetailField[], fullWidth: number, columns: number): number {
  let height = 0;
  for (const field of row) {
    const fieldHeight = measureField(doc, field, getFieldWidth(field, fullWidth, columns));
    if (fieldHeight > height) {
      height = fieldHeight;
    }
  }
  return height;
}

// Poora section kitna uncha hoga (heading + rows)
function measureSection(doc: PDFKit.PDFDocument, section: DetailSection, width: number, columns: number): number {
  let height = 26;
  for (const row of groupFieldsIntoRows(section.fields, columns)) {
    height = height + measureRow(doc, row, width, columns);
  }
  return height;
}

// Ek field likhta hai: upar chhota grey label, neeche bold value
function drawField(doc: PDFKit.PDFDocument, field: DetailField, x: number, y: number, width: number): void {
  doc.font("Helvetica-Bold").fontSize(6.8).fillColor(BRAND_COLORS.muted);
  doc.text(field.label.toUpperCase(), x, y, { width: width, characterSpacing: 1, lineBreak: false });
  doc.font("Helvetica-Bold").fontSize(9.5).fillColor(BRAND_COLORS.ink);
  doc.text(field.value, x, y + 10, { width: width });
}

// Section likhta hai (heading + fields ki grid) aur neeche wala y deta hai
function drawSection(
  doc: PDFKit.PDFDocument,
  section: DetailSection,
  x: number,
  y: number,
  width: number,
  columns: number
): number {
  let currentY = ensureSpace(doc, y, 60);
  currentY = drawSectionTitle(doc, section.title, x, currentY, width);

  for (const row of groupFieldsIntoRows(section.fields, columns)) {
    const rowHeight = measureRow(doc, row, width, columns);
    currentY = ensureSpace(doc, currentY, rowHeight);
    let fieldX = x;
    for (const field of row) {
      const fieldWidth = getFieldWidth(field, width, columns);
      drawField(doc, field, fieldX, currentY, fieldWidth);
      fieldX = fieldX + fieldWidth + COLUMN_GAP;
    }
    currentY = currentY + rowHeight;
  }

  return currentY;
}

// Do sections ek saath (bayen aur dayen), e.g. Vehicle aur Passenger details
function drawTwoSections(doc: PDFKit.PDFDocument, left: DetailSection, right: DetailSection, y: number): number {
  const halfWidth = (CONTENT_WIDTH - 24) / 2;
  let height = measureSection(doc, left, halfWidth, 2);
  const rightHeight = measureSection(doc, right, halfWidth, 2);
  if (rightHeight > height) {
    height = rightHeight;
  }

  // Dono ek hi page par shuru hon
  const startY = ensureSpace(doc, y, height);
  const leftBottom = drawSection(doc, left, MARGIN, startY, halfWidth, 2);
  const rightBottom = drawSection(doc, right, MARGIN + halfWidth + 24, startY, halfWidth, 2);
  if (leftBottom > rightBottom) {
    return leftBottom;
  }
  return rightBottom;
}

// Price ki ek row: bayen label, dayen amount, neeche patli line
function drawPriceRow(doc: PDFKit.PDFDocument, label: string, amount: string, y: number, width: number): number {
  const amountWidth = 80;
  const labelWidth = width - amountWidth - 10;
  doc.font("Helvetica").fontSize(9);
  const height = doc.heightOfString(label, { width: labelWidth }) + 11;
  const rowY = ensureSpace(doc, y, height);

  doc.fillColor(BRAND_COLORS.muted).text(label, MARGIN, rowY + 5.5, { width: labelWidth });
  doc.font("Helvetica-Bold").fontSize(9.5).fillColor(BRAND_COLORS.ink);
  doc.text(amount, MARGIN + width - amountWidth, rowY + 5.5, { width: amountWidth, align: "right" });
  doc.moveTo(MARGIN, rowY + height).lineTo(MARGIN + width, rowY + height);
  doc.lineWidth(0.6).strokeColor(BRAND_COLORS.line).stroke();

  return rowY + height;
}

// Total ka dark box: orange total amount, neeche paid aur balance
function drawTotalBox(doc: PDFKit.PDFDocument, booking: BookingResponse, currency: string, y: number, width: number): number {
  const height = 56;
  const boxY = ensureSpace(doc, y + 10, height);
  doc.roundedRect(MARGIN, boxY, width, height, 10).fill(BRAND_COLORS.night);

  doc.font("Helvetica-Bold").fontSize(8).fillColor(BRAND_COLORS.white);
  doc.text("TOTAL BOOKING AMOUNT", MARGIN + 16, boxY + 15, { characterSpacing: 1.5, lineBreak: false });
  const paidText =
    "Paid " + formatMoney(currency, booking.amountPaid) + "   |   Balance due " + formatMoney(currency, booking.balanceDue);
  doc.font("Helvetica").fontSize(7.5).fillColor(FOOTER_TEXT_GREY);
  doc.text(paidText, MARGIN + 16, boxY + 32, { lineBreak: false });

  doc.font("Helvetica-Bold").fontSize(18).fillColor(BRAND_COLORS.accentBright);
  doc.text(formatMoney(currency, booking.total), MARGIN + width - 136, boxY + 19, { width: 120, align: "right" });

  return boxY + height;
}

// Price information (bayen column): breakdown aur total box
function drawPriceSection(
  doc: PDFKit.PDFDocument,
  booking: BookingResponse,
  currency: string,
  y: number,
  width: number
): number {
  let currentY = drawSectionTitle(doc, "Price information", MARGIN, y, width);
  for (const row of getPriceRows(booking, currency)) {
    currentY = drawPriceRow(doc, row.label, row.amount, currentY, width);
  }
  return drawTotalBox(doc, booking, currency, currentY, width);
}

// Pickup instructions ka box kitna uncha hoga
function measureInstructions(doc: PDFKit.PDFDocument, width: number): number {
  doc.font("Helvetica").fontSize(8.5);
  let height = 36;
  for (const instruction of PICKUP_INSTRUCTIONS) {
    height = height + doc.heightOfString(instruction, { width: width - 46 }) + 7;
  }
  return height + 8;
}

// Pickup instructions ka halka orange box (bayen orange patti), x aur width ke saath
function drawInstructions(doc: PDFKit.PDFDocument, x: number, y: number, width: number): number {
  const height = measureInstructions(doc, width);

  doc.roundedRect(x, y, width, height, 10).fill(BRAND_COLORS.accentSoft);
  doc.rect(x, y, 4, height).fill(BRAND_COLORS.accent);

  doc.font("Helvetica-Bold").fontSize(8).fillColor(BRAND_COLORS.accentInk);
  doc.text("IMPORTANT PICKUP", x + 18, y + 14, { characterSpacing: 1.8, lineBreak: false });
  doc.text("INSTRUCTIONS", x + 18, y + 24, { characterSpacing: 1.8, lineBreak: false });

  let lineY = y + 44;
  for (const instruction of PICKUP_INSTRUCTIONS) {
    doc.circle(x + 21, lineY + 4, 2).fill(BRAND_COLORS.accent);
    doc.font("Helvetica").fontSize(8.5).fillColor(BRAND_COLORS.ink);
    doc.text(instruction, x + 30, lineY, { width: width - 46 });
    lineY = lineY + doc.heightOfString(instruction, { width: width - 46 }) + 7;
  }

  return y + height;
}

// Neeche ka hissa: bayen price information, dayen pickup instructions
function drawPriceAndInstructions(doc: PDFKit.PDFDocument, booking: BookingResponse, currency: string, y: number): number {
  const gap = 20;
  const priceWidth = Math.round(CONTENT_WIDTH * 0.58);
  const instructionsWidth = CONTENT_WIDTH - priceWidth - gap;

  // Kam se kam title, pehli price row aur instructions box ek page par aa jayen
  const startY = ensureSpace(doc, y, measureInstructions(doc, instructionsWidth) + 10);
  const instructionsBottom = drawInstructions(doc, MARGIN + priceWidth + gap, startY + 10, instructionsWidth);
  const priceBottom = drawPriceSection(doc, booking, currency, startY, priceWidth);
  if (priceBottom > instructionsBottom) {
    return priceBottom;
  }
  return instructionsBottom;
}

// Har page ke neeche dark footer (shukriya, website, contact, page number)
function drawFooter(doc: PDFKit.PDFDocument, companyName: string, pageNumber: number, pageCount: number): void {
  const top = PAGE_HEIGHT - FOOTER_HEIGHT;
  doc.rect(0, top, PAGE_WIDTH, FOOTER_HEIGHT).fill(BRAND_COLORS.night);
  doc.rect(0, top, PAGE_WIDTH, 3).fill(BRAND_COLORS.accent);

  doc.font("Helvetica-Bold").fontSize(11).fillColor(BRAND_COLORS.white);
  doc.text("Thank you for choosing " + companyName, 0, top + 16, { width: PAGE_WIDTH, align: "center", lineBreak: false });
  doc.font("Helvetica").fontSize(8).fillColor(FOOTER_TEXT_GREY);
  doc.text(COMPANY_INFO.tagline, 0, top + 33, { width: PAGE_WIDTH, align: "center", lineBreak: false });

  const contactLine = COMPANY_INFO.websiteText + "   |   " + COMPANY_INFO.phone + "   |   " + COMPANY_INFO.email;
  doc.font("Helvetica-Bold").fontSize(8).fillColor(BRAND_COLORS.accentBright);
  doc.text(contactLine, 0, top + 49, { width: PAGE_WIDTH, align: "center", lineBreak: false });

  if (pageCount > 1) {
    doc.font("Helvetica").fontSize(7).fillColor(FOOTER_TEXT_GREY);
    doc.text("Page " + pageNumber + " of " + pageCount, PAGE_WIDTH - MARGIN - 80, top + 51, { width: 80, align: "right", lineBreak: false });
  }
}

// Booking se PDF bana kar Buffer (file ka data) wapas karta hai
export function createBookingPdf(booking: BookingResponse, companyName: string, currency: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // bufferPages: aakhir me har page par footer lagane ke liye
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: MARGIN, bottom: 10, left: MARGIN, right: MARGIN },
      bufferPages: true,
      info: { Title: "Booking Confirmation " + booking.bookingNumber, Author: companyName },
    });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, companyName, booking.bookingNumber);
    let y = HEADER_HEIGHT + 24;
    y = drawConfirmedBanner(doc, booking, y);
    y = drawReferenceBoxes(doc, getReferenceFields(booking), y + 14);
    y = drawSection(doc, getJourneySection(booking), MARGIN, y + 22, CONTENT_WIDTH, 3);
    y = drawTwoSections(doc, getVehicleSection(booking), getPassengerSection(booking), y + 12);
    drawPriceAndInstructions(doc, booking, currency, y + 14);

    // Har page par footer
    const pageRange = doc.bufferedPageRange();
    for (let pageIndex = 0; pageIndex < pageRange.count; pageIndex = pageIndex + 1) {
      doc.switchToPage(pageRange.start + pageIndex);
      drawFooter(doc, companyName, pageIndex + 1, pageRange.count);
    }

    doc.end();
  });
}
