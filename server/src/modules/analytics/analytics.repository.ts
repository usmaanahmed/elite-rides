// Page views ke database queries (sirf queries, koi business logic nahi)
import { PageView } from "./analytics.model.js";
import {
  DailyTrafficRecord,
  DeviceVisitorsRecord,
  HourlyViewsRecord,
  NewPageView,
  PageStatRecord,
  PageViewFilter,
} from "./analytics.types.js";

export function createPageView(data: NewPageView) {
  return PageView.create(data);
}

// Kitne page views hue (filter khaali ho to shuru se ab tak)
export function countPageViews(filter: PageViewFilter): Promise<number> {
  return PageView.countDocuments(filter);
}

// Kitne alag alag visitors aaye
export async function countUniqueVisitors(filter: PageViewFilter): Promise<number> {
  const result = await PageView.aggregate([
    { $match: filter },
    { $group: { _id: "$visitorId" } },
    { $count: "total" },
  ]);

  if (result.length === 0) {
    return 0;
  }
  return result[0].total;
}

// Sab se zyada dekhe gaye pages, zyada views pehle
export async function findTopPages(filter: PageViewFilter, limit: number): Promise<PageStatRecord[]> {
  const result = await PageView.aggregate([
    { $match: filter },
    {
      $group: {
        _id: "$path",
        views: { $sum: 1 },
        visitorIds: { $addToSet: "$visitorId" },
        // Khaali title se koi bhi asli title "bara" hota hai, is liye $max asli title de deta hai
        title: { $max: "$title" },
      },
    },
    { $project: { title: 1, views: 1, visitors: { $size: "$visitorIds" } } },
    { $sort: { views: -1, _id: 1 } },
    { $limit: limit },
  ]);
  return result as PageStatRecord[];
}

// Har din ke views aur visitors, firstDay ("2026-11-15") se aaj tak
export async function findDailyTraffic(firstDay: string): Promise<DailyTrafficRecord[]> {
  const result = await PageView.aggregate([
    { $match: { day: { $gte: firstDay } } },
    { $group: { _id: "$day", views: { $sum: 1 }, visitorIds: { $addToSet: "$visitorId" } } },
    { $project: { views: 1, visitors: { $size: "$visitorIds" } } },
  ]);
  return result as DailyTrafficRecord[];
}

// Ek din ke har ghante ke views
export async function findHourlyViews(day: string): Promise<HourlyViewsRecord[]> {
  const result = await PageView.aggregate([
    { $match: { day: day } },
    { $group: { _id: "$hour", views: { $sum: 1 } } },
  ]);
  return result as HourlyViewsRecord[];
}

// Har device (desktop/mobile/tablet) se kitne alag visitors aaye
export async function findDeviceVisitors(filter: PageViewFilter): Promise<DeviceVisitorsRecord[]> {
  const result = await PageView.aggregate([
    { $match: filter },
    { $group: { _id: { device: "$device", visitorId: "$visitorId" } } },
    { $group: { _id: "$_id.device", visitors: { $sum: 1 } } },
  ]);
  return result as DeviceVisitorsRecord[];
}
