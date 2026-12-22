// Saari permissions ki list. Har page (module) par 4 kaam ho sakte hain: view, create, edit, delete.
// Permission ek simple text hoti hai, e.g. "drivers.view" ya "coupons.delete"

export interface PermissionModule {
  // e.g. "drivers"
  key: string;
  // Role form me dikhne wala naam
  label: string;
  // Role form me section ka naam
  group: string;
}

export const PERMISSION_ACTIONS: string[] = ["view", "create", "edit", "delete"];

export const PERMISSION_MODULES: PermissionModule[] = [
  { key: "dashboard", label: "Dashboard", group: "Overview" },
  { key: "bookings", label: "Bookings", group: "Overview" },
  { key: "websiteTraffic", label: "Website Traffic", group: "Overview" },

  { key: "airports", label: "Airports", group: "Addresses" },
  { key: "stations", label: "Stations", group: "Addresses" },
  { key: "ports", label: "Ports", group: "Addresses" },
  { key: "cities", label: "Cities", group: "Addresses" },
  { key: "dropdownAddresses", label: "Drop down Addresses", group: "Addresses" },
  { key: "banAddresses", label: "Ban Addresses", group: "Addresses" },
  { key: "congestionAddresses", label: "Congestion Addresses", group: "Addresses" },

  { key: "vehicles", label: "Vehicles & Mileage Setting", group: "Pricing" },
  { key: "fixedPrices", label: "Fixed Price Setting", group: "Pricing" },
  { key: "priceChecker", label: "Price Checker", group: "Pricing" },

  { key: "surchargeAddresses", label: "Surcharge Addresses", group: "Surcharges" },
  { key: "surchargeDates", label: "Surcharge On Date", group: "Surcharges" },
  { key: "surchargeNight", label: "Surcharge Night", group: "Surcharges" },

  { key: "drivers", label: "Drivers", group: "Drivers" },
  { key: "suppliers", label: "Suppliers", group: "Drivers" },

  { key: "coupons", label: "Coupons", group: "Coupons" },

  { key: "blogs", label: "Blogs", group: "Content" },
  { key: "events", label: "Events", group: "Content" },
  { key: "partners", label: "Partners", group: "Content" },
  { key: "tours", label: "Tours", group: "Content" },
  { key: "faqs", label: "FAQs", group: "Content" },
  { key: "terms", label: "Terms & Conditions", group: "Content" },
  { key: "privacyPolicy", label: "Privacy Policy", group: "Content" },

  { key: "employees", label: "Employees", group: "Team" },
  { key: "roles", label: "Roles", group: "Team" },
  { key: "departments", label: "Departments", group: "Team" },

  { key: "settings", label: "Settings", group: "Settings" },
];

// Har module aur har action ki poori list, e.g. ["dashboard.view", "dashboard.create", ...]
export function getAllPermissionKeys(): string[] {
  const keys: string[] = [];
  for (const permissionModule of PERMISSION_MODULES) {
    for (const action of PERMISSION_ACTIONS) {
      keys.push(permissionModule.key + "." + action);
    }
  }
  return keys;
}
