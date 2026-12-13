// Ek din ("2026-12-14") me din jorta/ghatata hai: ("2026-12-14", -1) -> "2026-12-13"
// Sirf calendar ka hisaab hai, is liye summer/winter time change ka koi asar nahi
export function addDaysToDay(day: string, days: number): string {
  // Dopahar 12 baje (UTC) se shuru karo taake din kabhi galti se aage/peeche na ho
  const date = new Date(day + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
