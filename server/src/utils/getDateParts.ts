// Kisi waqt ko company ke time zone (e.g. London) ka din, mahina aur ghanta bana deta hai
// e.g. 14 Dec 2026, 3:20pm -> { day: "2026-12-14", month: "2026-12", hour: 15 }
import { env } from "../config/env.js";

export interface DateParts {
  day: string;
  month: string;
  hour: number;
}

// hourCycle "h23" se raat 12 baje "00" aata hai ("24" nahi)
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: env.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

export function getDateParts(date: Date): DateParts {
  let year = "";
  let month = "";
  let day = "";
  let hour = "";

  for (const part of dateFormatter.formatToParts(date)) {
    if (part.type === "year") year = part.value;
    if (part.type === "month") month = part.value;
    if (part.type === "day") day = part.value;
    if (part.type === "hour") hour = part.value;
  }

  return {
    day: year + "-" + month + "-" + day,
    month: year + "-" + month,
    hour: Number(hour),
  };
}
