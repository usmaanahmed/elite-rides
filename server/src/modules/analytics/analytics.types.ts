// Website analytics (live visitors + page views) ke TypeScript types

export type DeviceType = "desktop" | "mobile" | "tablet";

// ---------- Website se aane wala data (validation ke baad) ----------

// Visitor ne ek page khola
export interface PageViewInput {
  // Har browser tab ka apna random id (refresh par naya banta hai)
  tabId: string;
  // Har browser ka random id (hamesha same rehta hai), "unique visitors" ginne ke liye
  visitorId: string;
  // e.g. "/airports/6af88c0bdf35456df38b4292"
  path: string;
  // Browser tab ka title, e.g. "Heathrow Airport transfers | Elite Rides" (khaali bhi ho sakta hai)
  title: string;
}

// Har 15 second baad website batati hai ke visitor abhi bhi site par hai
export interface HeartbeatInput extends PageViewInput {
  // true = tab saamne khula hai, false = tab peeche (background) me hai
  isActive: boolean;
}

// ---------- Memory (RAM) me rakha hua live data ----------

// Ek khula hua browser tab
export interface LiveSession {
  tabId: string;
  visitorId: string;
  path: string;
  title: string;
  device: DeviceType;
  isActive: boolean;
  startedAt: Date;
  lastSeenAt: Date;
}

// Live chart ka ek point: kisi minute par kitne log online thay
export interface LiveHistoryPoint {
  time: string;
  visitors: number;
}

// ---------- Database ----------

// Ek page view jaisa database me save hota hai
export interface NewPageView {
  path: string;
  title: string;
  visitorId: string;
  device: DeviceType;
  // Company ke time zone me: "2026-12-14", "2026-12" aur 0-23
  day: string;
  month: string;
  hour: number;
}

// Page views ko din ya mahine se filter karna. Khaali object = shuru se ab tak
export interface PageViewFilter {
  day?: string;
  month?: string;
}

// Database aggregate ke results
export interface PageStatRecord {
  _id: string;
  title: string;
  views: number;
  visitors: number;
}

export interface DailyTrafficRecord {
  _id: string;
  views: number;
  visitors: number;
}

export interface HourlyViewsRecord {
  _id: number;
  views: number;
}

export interface DeviceVisitorsRecord {
  _id: DeviceType;
  visitors: number;
}

// ---------- Admin panel ko bheja jaane wala data ----------

export interface DeviceCount {
  device: DeviceType;
  visitors: number;
}

// Ek page jis par abhi log hain
export interface LivePage {
  path: string;
  title: string;
  visitors: number;
}

// Ek khula tab jaisa admin ko bheja jaata hai (visitorId nahi bhejte)
export interface LiveSessionResponse {
  id: string;
  path: string;
  title: string;
  device: DeviceType;
  isActive: boolean;
  startedAt: string;
  lastSeenAt: string;
}

export interface LiveStatsResponse {
  // Abhi kitne alag alag log (browsers) site par hain
  onlineVisitors: number;
  // In me se kitno ka tab saamne khula hai
  activeVisitors: number;
  // Kitne tabs khule hain (ek banda 2 tabs khol sakta hai)
  openTabs: number;
  pages: LivePage[];
  sessions: LiveSessionResponse[];
  devices: DeviceCount[];
  // Pichle 60 minute, har minute ka ek point (purana pehle)
  history: LiveHistoryPoint[];
  checkedAt: string;
}

export interface TrafficTotals {
  views: number;
  visitors: number;
}

export interface PageStat {
  path: string;
  title: string;
  views: number;
  visitors: number;
}

export interface DailyTraffic {
  day: string;
  views: number;
  visitors: number;
}

export interface HourlyViews {
  hour: number;
  views: number;
}

export interface TrafficSummaryResponse {
  today: TrafficTotals;
  yesterday: TrafficTotals;
  thisMonth: TrafficTotals;
  allTime: TrafficTotals;
  topPagesToday: PageStat[];
  topPagesThisMonth: PageStat[];
  topPagesAllTime: PageStat[];
  last30Days: DailyTraffic[];
  todayByHour: HourlyViews[];
  devicesToday: DeviceCount[];
  timeZone: string;
}
