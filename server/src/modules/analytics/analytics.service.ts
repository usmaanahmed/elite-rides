// Website analytics ki business logic:
// 1) Live: abhi kaun site par hai (memory me), 2) History: page views (database me)
import { env } from "../../config/env.js";
import { addDaysToDay } from "../../utils/addDaysToDay.js";
import { getDateParts } from "../../utils/getDateParts.js";
import {
  addLiveHistoryPoint,
  countLiveSessions,
  deleteLiveSession,
  deleteOldestLiveHistoryPoint,
  findAllLiveSessions,
  findLiveHistory,
  findLiveSession,
  saveLiveSession,
} from "./analytics.liveStore.js";
import {
  countPageViews,
  countUniqueVisitors,
  createPageView,
  findDailyTraffic,
  findDeviceVisitors,
  findHourlyViews,
  findTopPages,
} from "./analytics.repository.js";
import {
  DailyTraffic,
  DeviceCount,
  DeviceType,
  HeartbeatInput,
  HourlyViews,
  LivePage,
  LiveSession,
  LiveSessionResponse,
  LiveStatsResponse,
  PageStat,
  PageStatRecord,
  PageViewFilter,
  PageViewInput,
  TrafficSummaryResponse,
  TrafficTotals,
} from "./analytics.types.js";

// Website har 15 second baad batati hai. Background tabs ko browser 1 minute tak rok sakta hai,
// is liye 75 second tak koi khabar na aaye tab hi visitor ko "chala gaya" maante hain
const SESSION_TIMEOUT_MS = 75 * 1000;

// Memory bachane ke liye: is se zyada tabs ek saath yaad nahi rakhte
const MAX_LIVE_SESSIONS = 10000;

// Live chart: har minute ek point, pichle 60 minute
const HISTORY_INTERVAL_MS = 60 * 1000;
const HISTORY_POINT_COUNT = 60;

// Har list me kitne top pages bhejne hain
const TOP_PAGES_LIMIT = 50;

// Daily chart kitne din ka hai
const DAILY_CHART_DAYS = 30;

// Devices hamesha isi tarteeb me bhejte hain
const DEVICE_ORDER: DeviceType[] = ["desktop", "mobile", "tablet"];

// ================= Helpers =================

// Browser ki "User-Agent" line se device ka andaza lagata hai
export function getDeviceType(userAgent: string): DeviceType {
  if (/iPad|Tablet|PlayBook|Silk/i.test(userAgent)) {
    return "tablet";
  }
  // Android tablets ki User-Agent me "Mobile" nahi hota
  if (/Android/i.test(userAgent) && !/Mobile/i.test(userAgent)) {
    return "tablet";
  }
  if (/Mobi|iPhone|iPod|Android/i.test(userAgent)) {
    return "mobile";
  }
  return "desktop";
}

// Kitne alag alag visitors (ek banda 2 tabs khol le to bhi 1 gina jaata hai)
function countUniqueVisitorIds(sessions: LiveSession[]): number {
  const visitorIds = new Set<string>();
  for (const session of sessions) {
    visitorIds.add(session.visitorId);
  }
  return visitorIds.size;
}

// Har device ke liye 0 se shuru hone wali list
function createEmptyDeviceCounts(): DeviceCount[] {
  const counts: DeviceCount[] = [];
  for (const device of DEVICE_ORDER) {
    counts.push({ device: device, visitors: 0 });
  }
  return counts;
}

// Jin tabs ki 75 second se koi khabar nahi, unhein hata deta hai
function removeExpiredSessions(): void {
  const now = Date.now();
  for (const session of findAllLiveSessions()) {
    if (now - session.lastSeenAt.getTime() > SESSION_TIMEOUT_MS) {
      deleteLiveSession(session.tabId);
    }
  }
}

// ================= Website se aane wale events =================

// Tab ko "online" list me daalta / update karta hai
function markTabOnline(input: HeartbeatInput, userAgent: string): void {
  const existingSession = findLiveSession(input.tabId);

  // Naya tab hai aur list bhar chuki hai: pehle purane hatao, phir bhi jagah na ho to chhor do
  if (!existingSession && countLiveSessions() >= MAX_LIVE_SESSIONS) {
    removeExpiredSessions();
    if (countLiveSessions() >= MAX_LIVE_SESSIONS) {
      return;
    }
  }

  const now = new Date();
  let startedAt = now;
  if (existingSession) {
    startedAt = existingSession.startedAt;
  }

  saveLiveSession({
    tabId: input.tabId,
    visitorId: input.visitorId,
    path: input.path,
    title: input.title,
    device: getDeviceType(userAgent),
    isActive: input.isActive,
    startedAt: startedAt,
    lastSeenAt: now,
  });
}

// Visitor ne page khola: live list update karo aur database me page view save karo
export async function recordPageView(input: PageViewInput, userAgent: string): Promise<void> {
  markTabOnline({ ...input, isActive: true }, userAgent);

  const dateParts = getDateParts(new Date());
  await createPageView({
    path: input.path,
    title: input.title,
    visitorId: input.visitorId,
    device: getDeviceType(userAgent),
    day: dateParts.day,
    month: dateParts.month,
    hour: dateParts.hour,
  });
}

// Visitor abhi bhi site par hai (har 15 second)
export function recordHeartbeat(input: HeartbeatInput, userAgent: string): void {
  markTabOnline(input, userAgent);
}

// Visitor ne tab band kar diya
export function recordLeave(tabId: string): void {
  deleteLiveSession(tabId);
}

// ================= Live chart ki history =================

// Abhi kitne log online hain, yeh chart ke liye yaad rakhta hai
function saveLiveHistoryPoint(): void {
  removeExpiredSessions();
  addLiveHistoryPoint({
    time: new Date().toISOString(),
    visitors: countUniqueVisitorIds(findAllLiveSessions()),
  });

  if (findLiveHistory().length > HISTORY_POINT_COUNT) {
    deleteOldestLiveHistoryPoint();
  }
}

// Server start hone par ek dafa chalta hai: har minute ek point save karta hai
export function startLiveVisitorHistory(): void {
  saveLiveHistoryPoint();
  const timer = setInterval(saveLiveHistoryPoint, HISTORY_INTERVAL_MS);
  // Yeh timer server ko band hone se nahi rokta
  timer.unref();
}

// ================= Admin ke liye: live data =================

// Har page par kitne alag visitors hain, zyada wale pehle
function getLivePages(sessions: LiveSession[]): LivePage[] {
  // path -> us page par visitors ke ids
  const visitorsByPath = new Map<string, Set<string>>();
  const titleByPath = new Map<string, string>();

  for (const session of sessions) {
    let visitorIds = visitorsByPath.get(session.path);
    if (!visitorIds) {
      visitorIds = new Set<string>();
      visitorsByPath.set(session.path, visitorIds);
    }
    visitorIds.add(session.visitorId);

    // Jo tab title bhej raha hai, wahi title rakho
    if (session.title !== "") {
      titleByPath.set(session.path, session.title);
    }
  }

  const pages: LivePage[] = [];
  for (const [path, visitorIds] of visitorsByPath) {
    pages.push({ path: path, title: titleByPath.get(path) || "", visitors: visitorIds.size });
  }

  pages.sort((first, second) => second.visitors - first.visitors);
  return pages;
}

// Har device se kitne visitors online hain (ek visitor ek hi dafa gina jaata hai)
function getLiveDevices(sessions: LiveSession[]): DeviceCount[] {
  const counts = createEmptyDeviceCounts();
  const countedVisitorIds = new Set<string>();

  for (const session of sessions) {
    if (countedVisitorIds.has(session.visitorId)) {
      continue;
    }
    countedVisitorIds.add(session.visitorId);

    for (const count of counts) {
      if (count.device === session.device) {
        count.visitors = count.visitors + 1;
      }
    }
  }
  return counts;
}

function toLiveSessionResponse(session: LiveSession): LiveSessionResponse {
  return {
    id: session.tabId,
    path: session.path,
    title: session.title,
    device: session.device,
    isActive: session.isActive,
    startedAt: session.startedAt.toISOString(),
    lastSeenAt: session.lastSeenAt.toISOString(),
  };
}

export function getLiveStats(): LiveStatsResponse {
  removeExpiredSessions();
  const sessions = findAllLiveSessions();

  const activeSessions: LiveSession[] = [];
  for (const session of sessions) {
    if (session.isActive) {
      activeSessions.push(session);
    }
  }

  // Naye visitors pehle
  const sortedSessions = [...sessions];
  sortedSessions.sort((first, second) => second.startedAt.getTime() - first.startedAt.getTime());

  const onlineVisitors = countUniqueVisitorIds(sessions);
  const now = new Date();

  // Chart ka aakhri point "abhi" ka hai, taake chart hamesha taaza dikhe
  const history = findLiveHistory();
  history.push({ time: now.toISOString(), visitors: onlineVisitors });

  return {
    onlineVisitors: onlineVisitors,
    activeVisitors: countUniqueVisitorIds(activeSessions),
    openTabs: sessions.length,
    pages: getLivePages(sessions),
    sessions: sortedSessions.map(toLiveSessionResponse),
    devices: getLiveDevices(sessions),
    history: history,
    checkedAt: now.toISOString(),
  };
}

// ================= Admin ke liye: history (database se) =================

function toPageStat(record: PageStatRecord): PageStat {
  return {
    path: record._id,
    title: record.title || "",
    views: record.views,
    visitors: record.visitors,
  };
}

async function getTopPages(filter: PageViewFilter): Promise<PageStat[]> {
  const records = await findTopPages(filter, TOP_PAGES_LIMIT);
  return records.map(toPageStat);
}

async function getTotals(filter: PageViewFilter): Promise<TrafficTotals> {
  const views = await countPageViews(filter);
  const visitors = await countUniqueVisitors(filter);
  return { views: views, visitors: visitors };
}

// Pichle 30 din, har din ek row. Jis din koi nahi aaya us ka 0
async function getLast30Days(today: string): Promise<DailyTraffic[]> {
  const firstDay = addDaysToDay(today, -(DAILY_CHART_DAYS - 1));
  const records = await findDailyTraffic(firstDay);

  const days: DailyTraffic[] = [];
  for (let index = 0; index < DAILY_CHART_DAYS; index++) {
    const day = addDaysToDay(firstDay, index);
    let views = 0;
    let visitors = 0;

    for (const record of records) {
      if (record._id === day) {
        views = record.views;
        visitors = record.visitors;
      }
    }
    days.push({ day: day, views: views, visitors: visitors });
  }
  return days;
}

// Aaj ke 24 ghante, har ghante ek row
async function getTodayByHour(today: string): Promise<HourlyViews[]> {
  const records = await findHourlyViews(today);

  const hours: HourlyViews[] = [];
  for (let hour = 0; hour < 24; hour++) {
    let views = 0;
    for (const record of records) {
      if (record._id === hour) {
        views = record.views;
      }
    }
    hours.push({ hour: hour, views: views });
  }
  return hours;
}

async function getDevicesToday(today: string): Promise<DeviceCount[]> {
  const records = await findDeviceVisitors({ day: today });
  const counts = createEmptyDeviceCounts();

  for (const count of counts) {
    for (const record of records) {
      if (record._id === count.device) {
        count.visitors = record.visitors;
      }
    }
  }
  return counts;
}

export async function getTrafficSummary(): Promise<TrafficSummaryResponse> {
  const dateParts = getDateParts(new Date());
  const today = dateParts.day;
  const yesterday = addDaysToDay(today, -1);
  const thisMonth = dateParts.month;

  // Saari queries ek saath chalti hain (ek ke baad ek nahi), is liye jaldi jawab aata hai
  const [
    todayTotals,
    yesterdayTotals,
    thisMonthTotals,
    allTimeTotals,
    topPagesToday,
    topPagesThisMonth,
    topPagesAllTime,
    last30Days,
    todayByHour,
    devicesToday,
  ] = await Promise.all([
    getTotals({ day: today }),
    getTotals({ day: yesterday }),
    getTotals({ month: thisMonth }),
    getTotals({}),
    getTopPages({ day: today }),
    getTopPages({ month: thisMonth }),
    getTopPages({}),
    getLast30Days(today),
    getTodayByHour(today),
    getDevicesToday(today),
  ]);

  return {
    today: todayTotals,
    yesterday: yesterdayTotals,
    thisMonth: thisMonthTotals,
    allTime: allTimeTotals,
    topPagesToday: topPagesToday,
    topPagesThisMonth: topPagesThisMonth,
    topPagesAllTime: topPagesAllTime,
    last30Days: last30Days,
    todayByHour: todayByHour,
    devicesToday: devicesToday,
    timeZone: env.timeZone,
  };
}
