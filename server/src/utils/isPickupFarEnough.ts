// Pickup time (UK time) abhi se kam az kam minimumHours door hai ya nahi, yeh batata hai
const UK_TIME_ZONE = "Europe/London";

// Abhi UK me kya waqt hai, as "wall clock" milliseconds (UTC ke tareeqe se, taake server ka timezone asar na kare)
function getUkNowInMilliseconds(): number {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: UK_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date());
  const values: Record<string, number> = {};
  for (const part of parts) {
    values[part.type] = Number(part.value);
  }

  // Kuch systems midnight ko "24" likhte hain
  const hour = values.hour % 24;
  return Date.UTC(values.year, values.month - 1, values.day, hour, values.minute);
}

// pickupDate "YYYY-MM-DD", pickupTime "HH:mm" (dono UK time). true = pickup kam az kam minimumHours door hai
export function isPickupFarEnough(pickupDate: string, pickupTime: string, minimumHours: number): boolean {
  const dateParts = pickupDate.split("-");
  const timeParts = pickupTime.split(":");
  const pickupInMilliseconds = Date.UTC(
    Number(dateParts[0]),
    Number(dateParts[1]) - 1,
    Number(dateParts[2]),
    Number(timeParts[0]),
    Number(timeParts[1])
  );

  const differenceInHours = (pickupInMilliseconds - getUkNowInMilliseconds()) / (1000 * 60 * 60);
  return differenceInHours >= minimumHours;
}
