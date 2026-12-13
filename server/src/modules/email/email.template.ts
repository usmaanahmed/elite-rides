// Booking confirmation email ka HTML banata hai (premium design, website ke colors).
// Email apps sirf simple HTML samajhti hain, is liye tables aur inline styles use hote hain.
import { BookingResponse } from "../booking/booking.types.js";
import {
  BRAND_COLORS,
  COMPANY_INFO,
  PICKUP_INSTRUCTIONS,
  formatMoney,
  formatPickupTime,
  formatTravelDate,
  getJourneySection,
  getPassengerSection,
  getPriceRows,
  getReferenceFields,
  getVehicleSection,
} from "./email.content.js";
import { DetailField, DetailSection } from "./email.types.js";

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// Customer ka likha text (naam, address, note) HTML me safe banata hai
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// true ho to yeh quotation hai (booking abhi confirm nahi hui)
function isQuotation(booking: BookingResponse): boolean {
  return booking.status === "quote_requested";
}

// Upar ka dark header: logo + company ka naam
function buildHeader(companyName: string, logoCid: string, headerLabel: string): string {
  let logoCell = "";
  if (logoCid !== "") {
    logoCell =
      `<td width="76" valign="middle" style="padding-right:16px;">` +
      `<div style="background:${BRAND_COLORS.white};border-radius:14px;padding:6px;width:64px;height:64px;">` +
      `<img src="cid:${logoCid}" width="64" height="64" alt="${escapeHtml(companyName)}" style="display:block;width:64px;height:64px;border:0;" />` +
      `</div></td>`;
  }
  return `
  <tr>
    <td style="background:${BRAND_COLORS.night};padding:28px 32px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>
          ${logoCell}
          <td valign="middle" style="font-family:${FONT};">
            <div style="color:${BRAND_COLORS.white};font-size:17px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">${escapeHtml(companyName)}</div>
            <div style="color:${BRAND_COLORS.accentBright};font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;margin-top:6px;">${escapeHtml(headerLabel)}</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr><td style="background:${BRAND_COLORS.accent};height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>`;
}

// "Booking confirmed" badge aur customer ko shukriya
function buildHero(booking: BookingResponse): string {
  const pickupWhen = formatTravelDate(booking.pickupDate) + " at " + formatPickupTime(booking.pickupTime);

  if (isQuotation(booking)) {
    return `
  <tr>
    <td style="padding:32px 32px 8px 32px;font-family:${FONT};">
      <span style="display:inline-block;background:${BRAND_COLORS.accentSoft};color:${BRAND_COLORS.accentInk};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:7px 14px;border-radius:999px;">Quotation sent</span>
      <h1 style="margin:18px 0 8px 0;color:${BRAND_COLORS.ink};font-size:24px;line-height:32px;font-weight:700;">Thank you, ${escapeHtml(booking.customer.name)}.</h1>
      <p style="margin:0;color:${BRAND_COLORS.muted};font-size:14px;line-height:22px;">Your journey is requested for <strong style="color:${BRAND_COLORS.ink};">${escapeHtml(pickupWhen)}</strong>. Your booking is not confirmed yet. We have sent you this quotation, and our team will review it shortly. <strong style="color:${BRAND_COLORS.ink};">Please wait for our confirmation email.</strong></p>
    </td>
  </tr>`;
  }

  return `
  <tr>
    <td style="padding:32px 32px 8px 32px;font-family:${FONT};">
      <span style="display:inline-block;background:${BRAND_COLORS.accentSoft};color:${BRAND_COLORS.accentInk};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:7px 14px;border-radius:999px;">&#10003;&nbsp; Booking confirmed</span>
      <h1 style="margin:18px 0 8px 0;color:${BRAND_COLORS.ink};font-size:24px;line-height:32px;font-weight:700;">Thank you, ${escapeHtml(booking.customer.name)}.</h1>
      <p style="margin:0;color:${BRAND_COLORS.muted};font-size:14px;line-height:22px;">Your ride is booked for <strong style="color:${BRAND_COLORS.ink};">${escapeHtml(pickupWhen)}</strong>. Your full booking details are below and attached as a PDF.</p>
    </td>
  </tr>`;
}

// Ek chhota box: upar label, neeche value (reference strip ke liye)
function buildReferenceCell(field: DetailField): string {
  return `
  <td width="50%" valign="top" style="padding:6px;">
    <div style="background:${BRAND_COLORS.surfaceMuted};border:1px solid ${BRAND_COLORS.line};border-radius:12px;padding:14px 16px;font-family:${FONT};">
      <div style="color:${BRAND_COLORS.muted};font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;">${escapeHtml(field.label)}</div>
      <div style="color:${BRAND_COLORS.ink};font-size:15px;font-weight:700;margin-top:6px;">${escapeHtml(field.value)}</div>
    </div>
  </td>`;
}

// "Booking reference" hissa: 2 x 2 boxes
function buildReferenceStrip(booking: BookingResponse): string {
  const fields = getReferenceFields(booking);
  let rows = "";
  for (let index = 0; index < fields.length; index = index + 2) {
    let secondCell = `<td width="50%"></td>`;
    if (index + 1 < fields.length) {
      secondCell = buildReferenceCell(fields[index + 1]);
    }
    rows = rows + `<tr>${buildReferenceCell(fields[index])}${secondCell}</tr>`;
  }
  return `
  <tr>
    <td style="padding:20px 26px 4px 26px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
    </td>
  </tr>`;
}

// Section ka chhota orange heading
function buildSectionTitle(title: string): string {
  return `<div style="font-family:${FONT};color:${BRAND_COLORS.accentInk};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding-bottom:10px;border-bottom:2px solid ${BRAND_COLORS.accent};display:inline-block;">${escapeHtml(title)}</div>`;
}

// Ek detail row: bayen label, dayen value
function buildDetailRow(field: DetailField): string {
  return `
  <tr>
    <td width="38%" valign="top" style="padding:11px 0;border-bottom:1px solid ${BRAND_COLORS.line};font-family:${FONT};color:${BRAND_COLORS.muted};font-size:13px;line-height:20px;">${escapeHtml(field.label)}</td>
    <td valign="top" style="padding:11px 0 11px 12px;border-bottom:1px solid ${BRAND_COLORS.line};font-family:${FONT};color:${BRAND_COLORS.ink};font-size:14px;font-weight:600;line-height:20px;">${escapeHtml(field.value)}</td>
  </tr>`;
}

// Poora section: heading + saari rows
function buildSection(section: DetailSection): string {
  let rows = "";
  for (const field of section.fields) {
    rows = rows + buildDetailRow(field);
  }
  return `
  <tr>
    <td style="padding:28px 32px 0 32px;">
      ${buildSectionTitle(section.title)}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;">${rows}</table>
    </td>
  </tr>`;
}

// Price ki ek row (label aur amount)
function buildPriceRow(label: string, amount: string): string {
  return `
  <tr>
    <td style="padding:9px 0;font-family:${FONT};color:${BRAND_COLORS.muted};font-size:13px;">${escapeHtml(label)}</td>
    <td align="right" style="padding:9px 0;font-family:${FONT};color:${BRAND_COLORS.ink};font-size:14px;font-weight:600;">${escapeHtml(amount)}</td>
  </tr>`;
}

// Price information: breakdown, total (dark box me) aur paid / balance
function buildPriceSection(booking: BookingResponse, currency: string): string {
  let rows = "";
  for (const row of getPriceRows(booking, currency)) {
    rows = rows + buildPriceRow(row.label, row.amount);
  }
  const paidRows =
    buildPriceRow("Amount paid", formatMoney(currency, booking.amountPaid)) +
    buildPriceRow("Balance due", formatMoney(currency, booking.balanceDue));

  return `
  <tr>
    <td style="padding:28px 32px 0 32px;">
      ${buildSectionTitle("Price information")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">${rows}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;background:${BRAND_COLORS.night};border-radius:12px;">
        <tr>
          <td style="padding:18px 20px;font-family:${FONT};color:${BRAND_COLORS.white};font-size:13px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;">Total booking amount</td>
          <td align="right" style="padding:18px 20px;font-family:${FONT};color:${BRAND_COLORS.accentBright};font-size:22px;font-weight:700;">${escapeHtml(formatMoney(currency, booking.total))}</td>
        </tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;">${paidRows}</table>
    </td>
  </tr>`;
}

// Pickup instructions ka halka orange box
function buildInstructions(): string {
  let items = "";
  for (const instruction of PICKUP_INSTRUCTIONS) {
    items =
      items +
      `<tr><td width="18" valign="top" style="font-family:${FONT};color:${BRAND_COLORS.accent};font-size:16px;line-height:22px;">&bull;</td>` +
      `<td style="font-family:${FONT};color:${BRAND_COLORS.ink};font-size:13px;line-height:22px;">${escapeHtml(instruction)}</td></tr>`;
  }
  return `
  <tr>
    <td style="padding:28px 32px 32px 32px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND_COLORS.accentSoft};border-left:4px solid ${BRAND_COLORS.accent};border-radius:10px;">
        <tr>
          <td style="padding:18px 20px;">
            <div style="font-family:${FONT};color:${BRAND_COLORS.accentInk};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px;">Important pickup instructions</div>
            <table role="presentation" cellpadding="0" cellspacing="0">${items}</table>
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

// Neeche ka dark footer: shukriya, tagline, website aur contact
function buildFooter(companyName: string): string {
  return `
  <tr>
    <td align="center" style="background:${BRAND_COLORS.night};padding:30px 32px;font-family:${FONT};">
      <div style="color:${BRAND_COLORS.white};font-size:16px;font-weight:700;">Thank you for choosing ${escapeHtml(companyName)}</div>
      <div style="color:#9aa0ab;font-size:12px;line-height:18px;margin-top:8px;">${escapeHtml(COMPANY_INFO.tagline)}</div>
      <div style="margin-top:16px;">
        <a href="${COMPANY_INFO.websiteUrl}" style="color:${BRAND_COLORS.accentBright};font-size:13px;font-weight:700;text-decoration:none;">${COMPANY_INFO.websiteText}</a>
      </div>
      <div style="color:#9aa0ab;font-size:12px;margin-top:8px;">${COMPANY_INFO.phone} &nbsp;|&nbsp; ${COMPANY_INFO.email}</div>
    </td>
  </tr>`;
}

// Poori email ka HTML. logoCid khaali ho to header bina logo ke banta hai
export function createBookingEmailHtml(
  booking: BookingResponse,
  companyName: string,
  currency: string,
  logoCid: string
): string {
  let headerLabel = "Booking Confirmation";
  let pageTitle = "Booking confirmed - ";
  let instructionsHtml = buildInstructions();
  if (isQuotation(booking)) {
    headerLabel = "Quotation";
    pageTitle = "Your quotation - ";
    instructionsHtml = "";
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${pageTitle}${escapeHtml(booking.bookingNumber)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND_COLORS.page};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND_COLORS.page};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${BRAND_COLORS.white};border-radius:18px;overflow:hidden;">
          ${buildHeader(companyName, logoCid, headerLabel)}
          ${buildHero(booking)}
          ${buildReferenceStrip(booking)}
          ${buildSection(getJourneySection(booking))}
          ${buildSection(getVehicleSection(booking))}
          ${buildSection(getPassengerSection(booking))}
          ${buildPriceSection(booking, currency)}
          ${instructionsHtml}
          ${buildFooter(companyName)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Jo email apps HTML nahi dikhatin unke liye simple text version
export function createBookingEmailText(booking: BookingResponse, companyName: string, currency: string): string {
  const sections = [getJourneySection(booking), getVehicleSection(booking), getPassengerSection(booking)];
  let text = "Hello " + booking.customer.name + ",\n\nYour booking is confirmed.\n\n";
  if (isQuotation(booking)) {
    text =
      "Hello " + booking.customer.name + ",\n\n" +
      "Your booking is not confirmed yet.\n" +
      "We have sent you this quotation. Our team will review it shortly, so please wait for our confirmation email.\n\n";
  }

  for (const field of getReferenceFields(booking)) {
    text = text + field.label + ": " + field.value + "\n";
  }
  for (const section of sections) {
    text = text + "\n" + section.title.toUpperCase() + "\n";
    for (const field of section.fields) {
      text = text + field.label + ": " + field.value + "\n";
    }
  }

  text = text + "\nPRICE INFORMATION\n";
  for (const row of getPriceRows(booking, currency)) {
    text = text + row.label + ": " + row.amount + "\n";
  }
  text = text + "Total booking amount: " + formatMoney(currency, booking.total) + "\n";
  text = text + "Amount paid: " + formatMoney(currency, booking.amountPaid) + "\n";
  text = text + "Balance due: " + formatMoney(currency, booking.balanceDue) + "\n";

  if (isQuotation(booking)) {
    text = text + "\nThank you for choosing " + companyName + "\n" + COMPANY_INFO.websiteText + "\n";
    return text;
  }

  text = text + "\nIMPORTANT PICKUP INSTRUCTIONS\n";
  for (const instruction of PICKUP_INSTRUCTIONS) {
    text = text + "- " + instruction + "\n";
  }

  text = text + "\nYour booking details are also attached as a PDF.\n\n";
  text = text + "Thank you for choosing " + companyName + "\n" + COMPANY_INFO.websiteText + "\n";
  return text;
}
