// Demand ka hisaab: hafte ke kis din aur kis ghante pickups hoti hain,
// aur customers pickup se kitne din pehle book karte hain (drivers ki planning aur marketing ke liye)
import { ReportBooking } from "../booking/booking.types.js";
import { getDaysBetween, isBillableBooking } from "./dashboard.rules.js";
import { LeadTimeBucket, LeadTimeStat, LeadTimeSummary } from "./dashboard.types.js";

const DAYS_IN_WEEK = 7;
const HOURS_IN_DAY = 24;

// Lead time ke khane, chhote se bare
const LEAD_TIME_BUCKETS: LeadTimeBucket[] = [
  "same_day",
  "next_day",
  "2_3_days",
  "4_7_days",
  "8_14_days",
  "15_30_days",
  "over_30_days",
];

// "2026-12-14" -> 0 (Monday) ... 6 (Sunday)
export function getWeekdayIndex(day: string): number {
  // getUTCDay() me Sunday 0 hai. Hum Monday ko 0 rakhte hain
  const sundayFirstIndex = new Date(day + "T12:00:00Z").getUTCDay();
  return (sundayFirstIndex + 6) % DAYS_IN_WEEK;
}

// 7 rows (Monday se Sunday) x 24 columns (00:00 se 23:00). Har khane me us din aur ghante ki pickups
export function calculateDemandHeatmap(bookings: ReportBooking[]): number[][] {
  const grid: number[][] = [];
  for (let weekday = 0; weekday < DAYS_IN_WEEK; weekday++) {
    const hours: number[] = [];
    for (let hour = 0; hour < HOURS_IN_DAY; hour++) {
      hours.push(0);
    }
    grid.push(hours);
  }

  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }

    // "08:30" -> 8
    const hour = Number(booking.pickupTime.slice(0, 2));
    if (Number.isNaN(hour) || hour < 0 || hour >= HOURS_IN_DAY) {
      continue;
    }

    const weekday = getWeekdayIndex(booking.pickupDate);
    grid[weekday][hour] = grid[weekday][hour] + 1;
  }
  return grid;
}

// Pickup se kitne din pehle booking hui -> kaunsa khana
export function getLeadTimeBucket(days: number): LeadTimeBucket {
  if (days <= 0) {
    return "same_day";
  }
  if (days === 1) {
    return "next_day";
  }
  if (days <= 3) {
    return "2_3_days";
  }
  if (days <= 7) {
    return "4_7_days";
  }
  if (days <= 14) {
    return "8_14_days";
  }
  if (days <= 30) {
    return "15_30_days";
  }
  return "over_30_days";
}

// Beech wali value (median): aadhi values is se kam hain, aadhi zyada
export function getMedian(numbers: number[]): number {
  if (numbers.length === 0) {
    return 0;
  }
  // Copy bana kar sort karte hain taake asli list na badle
  const sorted = [...numbers].sort((first, second) => first - second);
  const middleIndex = Math.floor((sorted.length - 1) / 2);
  return sorted[middleIndex];
}

// Customers pickup se kitne din pehle book karte hain
export function calculateLeadTimes(bookings: ReportBooking[]): LeadTimeSummary {
  const buckets: LeadTimeStat[] = [];
  for (const bucket of LEAD_TIME_BUCKETS) {
    buckets.push({ bucket: bucket, bookings: 0 });
  }

  const allLeadDays: number[] = [];
  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }

    // Admin ne booking pickup ke baad darj ki ho to minus aata hai, us ko 0 (same day) maante hain
    const leadDays = Math.max(0, getDaysBetween(booking.createdDay, booking.pickupDate));
    allLeadDays.push(leadDays);

    const bucketName = getLeadTimeBucket(leadDays);
    const stat = buckets.find((item) => item.bucket === bucketName);
    if (stat) {
      stat.bookings = stat.bookings + 1;
    }
  }

  return { buckets: buckets, medianDays: getMedian(allLeadDays) };
}
