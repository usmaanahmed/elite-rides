// Website analytics ke tests (database ke baghair): live visitors ki ginti aur date helpers
// Chalane ke liye: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { addDaysToDay } from "../../utils/addDaysToDay.js";
import { getDateParts } from "../../utils/getDateParts.js";
import { getDeviceType, getLiveStats, recordHeartbeat, recordLeave } from "./analytics.service.js";

const DESKTOP_BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";
const IPHONE_BROWSER = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";
const ANDROID_PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36";
const ANDROID_TABLET = "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";
const IPAD_BROWSER = "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";

test("device type is guessed from the browser's user agent", () => {
  assert.equal(getDeviceType(DESKTOP_BROWSER), "desktop");
  assert.equal(getDeviceType(IPHONE_BROWSER), "mobile");
  assert.equal(getDeviceType(ANDROID_PHONE), "mobile");
  assert.equal(getDeviceType(ANDROID_TABLET), "tablet");
  assert.equal(getDeviceType(IPAD_BROWSER), "tablet");
  assert.equal(getDeviceType(""), "desktop");
});

test("addDaysToDay works across months, years and clock changes", () => {
  assert.equal(addDaysToDay("2026-12-14", -1), "2026-12-13");
  assert.equal(addDaysToDay("2026-03-01", -1), "2026-02-28");
  assert.equal(addDaysToDay("2027-01-01", -1), "2026-12-31");
  // UK clocks go forward on 29 Mar 2026: the day before is still the 28th
  assert.equal(addDaysToDay("2026-03-30", -1), "2026-03-29");
  assert.equal(addDaysToDay("2026-12-14", -29), "2026-11-15");
});

test("getDateParts uses London time (summer and winter)", () => {
  // 23:30 UTC in winter = 23:30 in London (same day)
  assert.deepEqual(getDateParts(new Date("2026-12-14T23:30:00Z")), { day: "2026-12-14", month: "2026-12", hour: 23 });
  // 23:30 UTC in summer = 00:30 the next day in London (BST is UTC+1)
  assert.deepEqual(getDateParts(new Date("2026-06-30T23:30:00Z")), { day: "2026-07-01", month: "2026-07", hour: 0 });
  // Midnight shows as hour 0, never 24
  assert.equal(getDateParts(new Date("2026-12-15T00:00:00Z")).hour, 0);
});

test("live stats count people, pages, devices and active tabs", () => {
  // Visitor A: two tabs (home + an airport), desktop
  recordHeartbeat({ tabId: "tab-a-0001", visitorId: "visitor-a-01", path: "/", title: "", isActive: true }, DESKTOP_BROWSER);
  recordHeartbeat(
    { tabId: "tab-a-0002", visitorId: "visitor-a-01", path: "/airports/1", title: "Heathrow | Elite Rides", isActive: false },
    DESKTOP_BROWSER
  );
  // Visitor B: home on a phone, tab in the background
  recordHeartbeat({ tabId: "tab-b-0001", visitorId: "visitor-b-01", path: "/", title: "", isActive: false }, IPHONE_BROWSER);

  let live = getLiveStats();
  assert.equal(live.onlineVisitors, 2);
  assert.equal(live.activeVisitors, 1);
  assert.equal(live.openTabs, 3);
  assert.deepEqual(live.pages[0], { path: "/", title: "", visitors: 2 });
  assert.deepEqual(live.pages[1], { path: "/airports/1", title: "Heathrow | Elite Rides", visitors: 1 });
  assert.deepEqual(live.devices, [
    { device: "desktop", visitors: 1 },
    { device: "mobile", visitors: 1 },
    { device: "tablet", visitors: 0 },
  ]);

  // Visitor B moves to the blog page: still one session, now on a new page
  recordHeartbeat({ tabId: "tab-b-0001", visitorId: "visitor-b-01", path: "/blogs", title: "", isActive: true }, IPHONE_BROWSER);
  live = getLiveStats();
  assert.equal(live.openTabs, 3);
  assert.equal(live.activeVisitors, 2);

  // Visitor B closes the tab
  recordLeave("tab-b-0001");
  live = getLiveStats();
  assert.equal(live.onlineVisitors, 1);
  assert.equal(live.sessions.length, 2);
  // The admin never receives visitor ids
  assert.equal("visitorId" in live.sessions[0], false);

  recordLeave("tab-a-0001");
  recordLeave("tab-a-0002");
  assert.equal(getLiveStats().onlineVisitors, 0);
});
