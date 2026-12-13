// Dashboard ki range (7 din, 30 din, 90 din, 12 mahine) ko asli dinon me badalta hai,
// aur trend chart ke points banata hai. Har din company ke time zone ka "YYYY-MM-DD" hai
import { addDaysToDay } from "../../utils/addDaysToDay.js";
import { DashboardPeriods, DashboardRange, TrendBucket, TrendUnit } from "./dashboard.types.js";

// Din wali ranges me kitne din hain (12 mahine wali range mahinon me chalti hai, neeche dekho)
const DAYS_IN_RANGE: Record<string, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

const MONTHS_IN_YEAR = 12;

// Mahine me mahine jorta/ghatata hai: ("2026-12", -1) -> "2026-11", ("2026-01", -1) -> "2025-12"
export function addMonthsToMonth(month: string, months: number): string {
  const year = Number(month.slice(0, 4));
  const monthIndex = Number(month.slice(5, 7)) - 1;
  // Date.UTC saal khud aage/peeche kar deta hai
  const date = new Date(Date.UTC(year, monthIndex + months, 1));
  return date.toISOString().slice(0, 7);
}

// Mahine ka aakhri din: "2026-02" -> "2026-02-28"
export function getLastDayOfMonth(month: string): string {
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  // Agle mahine ka "din 0" = is mahine ka aakhri din
  const date = new Date(Date.UTC(year, monthNumber, 0));
  return date.toISOString().slice(0, 10);
}

// Ek saal pehle wala wahi din: "2026-12-14" -> "2025-12-14" (29 Feb na ho to 28 Feb)
export function getSameDayLastYear(day: string): string {
  const lastYearMonth = addMonthsToMonth(day.slice(0, 7), -MONTHS_IN_YEAR);
  const sameDay = lastYearMonth + "-" + day.slice(8, 10);
  const lastDayOfMonth = getLastDayOfMonth(lastYearMonth);

  // "YYYY-MM-DD" text ko seedha compare kar sakte hain
  if (sameDay > lastDayOfMonth) {
    return lastDayOfMonth;
  }
  return sameDay;
}

// Pickup ka din kis chart point me jaata hai: din wale chart me wahi din, mahine wale me "YYYY-MM"
export function getBucketKey(unit: TrendUnit, day: string): string {
  if (unit === "month") {
    return day.slice(0, 7);
  }
  return day;
}

// 7 / 30 / 90 din: har din ek point. Pichla period isi lambai ka hai, theek is se pehle
function getDailyPeriods(dayCount: number, today: string): DashboardPeriods {
  const firstDay = addDaysToDay(today, -(dayCount - 1));

  const buckets: TrendBucket[] = [];
  for (let index = 0; index < dayCount; index++) {
    const day = addDaysToDay(firstDay, index);
    buckets.push({ key: day, previousKey: addDaysToDay(day, -dayCount) });
  }

  return {
    unit: "day",
    current: { firstDay: firstDay, lastDay: today },
    previous: { firstDay: addDaysToDay(firstDay, -dayCount), lastDay: addDaysToDay(today, -dayCount) },
    buckets: buckets,
  };
}

// 12 mahine: is mahine samait pichle 12 mahine, har mahina ek point.
// Pichla period ek saal pehle ke wahi 12 mahine hain, aaj ki tareekh tak, taake muqabla barabar ho
function getMonthlyPeriods(today: string): DashboardPeriods {
  const thisMonth = today.slice(0, 7);
  const firstMonth = addMonthsToMonth(thisMonth, -(MONTHS_IN_YEAR - 1));

  const buckets: TrendBucket[] = [];
  for (let index = 0; index < MONTHS_IN_YEAR; index++) {
    const month = addMonthsToMonth(firstMonth, index);
    buckets.push({ key: month, previousKey: addMonthsToMonth(month, -MONTHS_IN_YEAR) });
  }

  return {
    unit: "month",
    current: { firstDay: firstMonth + "-01", lastDay: today },
    previous: {
      firstDay: addMonthsToMonth(firstMonth, -MONTHS_IN_YEAR) + "-01",
      lastDay: getSameDayLastYear(today),
    },
    buckets: buckets,
  };
}

// Range aur aaj ke din se period, pichla period aur chart ke points
export function getDashboardPeriods(range: DashboardRange, today: string): DashboardPeriods {
  if (range === "12m") {
    return getMonthlyPeriods(today);
  }
  return getDailyPeriods(DAYS_IN_RANGE[range], today);
}
