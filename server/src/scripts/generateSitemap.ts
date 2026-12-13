// Website ka sitemap.xml banata hai (Google / Bing ke liye saare pages ki list).
// Chalane ka tareeqa (server folder me): npm run sitemap
// Yeh client/public/sitemap.xml likhta hai. Naya blog, tour, event, airport, station, port,
// city ya route add/delete karne ke baad dobara chalao, phir client ko build/deploy karo.
import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { env } from "../config/env.js";
import {
  getPublicAirports,
  getPublicBlogs,
  getPublicCities,
  getPublicEvents,
  getPublicPorts,
  getPublicStations,
  getPublicTours,
} from "../modules/publicBooking/publicBooking.service.js";

// Live website ka address (aakhir me "/" nahi)
const SITE_URL = "https://elitelondonrides.co.uk";

// File kahan save hogi (server folder se chalane par client/public/sitemap.xml)
const OUTPUT_FILE = path.resolve(process.cwd(), "../client/public/sitemap.xml");

// Sitemap ki ek line
type SitemapEntry = {
  // e.g. "/blogs/my-first-blog"
  pagePath: string;
  // 0.0 se 1.0 tak: page kitna zaroori hai
  priority: string;
  // "YYYY-MM-DD" ya "" (pata na ho to nahi likhte)
  lastModified: string;
};

// Woh pages jin ka URL fixed hai (database se nahi aate).
// Booking steps (/booking/*, /tour-booking, /fixed-price-booking) jaan boojh kar nahi daale:
// yeh search results me nahi aane chahiye.
const STATIC_PAGES: SitemapEntry[] = [
  { pagePath: "/", priority: "1.0", lastModified: "" },
  { pagePath: "/cities", priority: "0.9", lastModified: "" },
  { pagePath: "/airport-routes", priority: "0.9", lastModified: "" },
  { pagePath: "/station-routes", priority: "0.9", lastModified: "" },
  { pagePath: "/port-routes", priority: "0.9", lastModified: "" },
  { pagePath: "/blogs", priority: "0.7", lastModified: "" },
  { pagePath: "/faqs", priority: "0.6", lastModified: "" },
  { pagePath: "/drive-with-us", priority: "0.5", lastModified: "" },
  { pagePath: "/register-as-supplier", priority: "0.5", lastModified: "" },
  { pagePath: "/terms-and-conditions", priority: "0.3", lastModified: "" },
  { pagePath: "/privacy-policy", priority: "0.3", lastModified: "" },
  { pagePath: "/sitemap", priority: "0.3", lastModified: "" },
];

// Date ko "YYYY-MM-DD" bana do (sitemap me yahi format chahiye)
function formatDate(date: Date | null): string {
  if (date === null) {
    return "";
  }
  return new Date(date).toISOString().slice(0, 10);
}

// XML ke khaas characters (& < > " ') ko safe bana do
function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Airports, unki routes aur "all routes" page wale links
async function getAirportEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const airports = await getPublicAirports();
  for (const airport of airports) {
    entries.push({ pagePath: "/airports/" + encodeURIComponent(airport.id), priority: "0.8", lastModified: "" });
    for (const route of airport.routes) {
      entries.push({ pagePath: "/airport-routes/" + encodeURIComponent(route.id), priority: "0.8", lastModified: "" });
    }
  }
  return entries;
}

// Stations aur unki routes
async function getStationEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const stations = await getPublicStations();
  for (const station of stations) {
    entries.push({ pagePath: "/stations/" + encodeURIComponent(station.id), priority: "0.8", lastModified: "" });
    for (const route of station.routes) {
      entries.push({ pagePath: "/station-routes/" + encodeURIComponent(route.id), priority: "0.8", lastModified: "" });
    }
  }
  return entries;
}

// Ports aur unki routes
async function getPortEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const ports = await getPublicPorts();
  for (const port of ports) {
    entries.push({ pagePath: "/ports/" + encodeURIComponent(port.id), priority: "0.8", lastModified: "" });
    for (const route of port.routes) {
      entries.push({ pagePath: "/port-routes/" + encodeURIComponent(route.id), priority: "0.8", lastModified: "" });
    }
  }
  return entries;
}

// City routes (city ka apna alag page nahi, sirf /cities par list hai)
async function getCityRouteEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const cities = await getPublicCities();
  for (const city of cities) {
    for (const route of city.routes) {
      entries.push({ pagePath: "/city-routes/" + encodeURIComponent(route.id), priority: "0.8", lastModified: "" });
    }
  }
  return entries;
}

// Tours (sirf wohi jo website par dikhte hain)
async function getTourEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const tours = await getPublicTours();
  for (const tour of tours) {
    entries.push({ pagePath: "/tours/" + encodeURIComponent(tour.id), priority: "0.7", lastModified: "" });
  }
  return entries;
}

// Events (sirf wohi jo website par dikhte hain)
async function getEventEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const events = await getPublicEvents();
  for (const event of events) {
    entries.push({ pagePath: "/events/" + encodeURIComponent(event.id), priority: "0.7", lastModified: "" });
  }
  return entries;
}

// Published blogs (last update ki date ke saath)
async function getBlogEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  const blogs = await getPublicBlogs();
  for (const blog of blogs) {
    entries.push({
      pagePath: "/blogs/" + encodeURIComponent(blog.slug),
      priority: "0.6",
      lastModified: formatDate(blog.updatedAt),
    });
  }
  return entries;
}

// Saari lines ko sitemap XML text me badlo (ek URL sirf ek baar)
function buildSitemapXml(entries: SitemapEntry[]): string {
  const addedPaths: string[] = [];
  const lines: string[] = [];

  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push("<!-- Yeh file server ki script banati hai (npm run sitemap). Haath se edit mat karo. -->");
  lines.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');

  for (const entry of entries) {
    if (addedPaths.includes(entry.pagePath)) {
      continue;
    }
    addedPaths.push(entry.pagePath);

    lines.push("  <url>");
    lines.push("    <loc>" + escapeXml(SITE_URL + entry.pagePath) + "</loc>");
    if (entry.lastModified !== "") {
      lines.push("    <lastmod>" + entry.lastModified + "</lastmod>");
    }
    lines.push("    <priority>" + entry.priority + "</priority>");
    lines.push("  </url>");
  }

  lines.push("</urlset>");
  return lines.join("\n") + "\n";
}

async function generateSitemap(): Promise<void> {
  await mongoose.connect(env.mongoUri);

  const entries: SitemapEntry[] = [...STATIC_PAGES];
  entries.push(...(await getAirportEntries()));
  entries.push(...(await getStationEntries()));
  entries.push(...(await getPortEntries()));
  entries.push(...(await getCityRouteEntries()));
  entries.push(...(await getTourEntries()));
  entries.push(...(await getEventEntries()));
  entries.push(...(await getBlogEntries()));

  const xml = buildSitemapXml(entries);
  fs.writeFileSync(OUTPUT_FILE, xml, "utf8");

  const urlCount = xml.split("<url>").length - 1;
  console.log(`Sitemap ban gaya: ${urlCount} pages -> ${OUTPUT_FILE}`);
  await mongoose.disconnect();
}

generateSitemap();
