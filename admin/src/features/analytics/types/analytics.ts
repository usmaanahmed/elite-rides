// Website traffic (live visitors + page views) ke types, server ke jawab jaise

export type DeviceType = 'desktop' | 'mobile' | 'tablet'

export type DeviceCount = {
  device: DeviceType
  visitors: number
}

// A page that has visitors on it right now
export type LivePage = {
  path: string
  // Browser tab title, e.g. "Heathrow Airport transfers | Elite Rides" (can be empty)
  title: string
  visitors: number
}

// One open browser tab on the website
export type LiveSession = {
  id: string
  path: string
  title: string
  device: DeviceType
  // false = the tab is open but in the background
  isActive: boolean
  // ISO date strings
  startedAt: string
  lastSeenAt: string
}

export type LiveHistoryPoint = {
  time: string
  visitors: number
}

export type LiveStats = {
  onlineVisitors: number
  activeVisitors: number
  openTabs: number
  pages: LivePage[]
  sessions: LiveSession[]
  devices: DeviceCount[]
  // One point a minute for the last hour, oldest first
  history: LiveHistoryPoint[]
  // When the server made this answer (ISO date string)
  checkedAt: string
}

export type TrafficTotals = {
  views: number
  visitors: number
}

export type PageStat = {
  path: string
  title: string
  views: number
  visitors: number
}

export type DailyTraffic = {
  // "2026-12-14"
  day: string
  views: number
  visitors: number
}

export type HourlyViews = {
  // 0 to 23
  hour: number
  views: number
}

export type TrafficSummary = {
  today: TrafficTotals
  yesterday: TrafficTotals
  thisMonth: TrafficTotals
  allTime: TrafficTotals
  topPagesToday: PageStat[]
  topPagesThisMonth: PageStat[]
  topPagesAllTime: PageStat[]
  last30Days: DailyTraffic[]
  todayByHour: HourlyViews[]
  devicesToday: DeviceCount[]
  // e.g. "Europe/London": "today" and "this month" are counted in this time zone
  timeZone: string
}

// The periods the top pages table can show
export type TrafficPeriod = 'today' | 'month' | 'allTime'
