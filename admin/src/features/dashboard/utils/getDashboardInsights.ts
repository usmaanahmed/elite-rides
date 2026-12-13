import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import { formatFare } from '../../bookings/utils/formatBookingValues'
import { WEEKDAY_NAMES } from '../constants/dashboardLabels'
import type { DashboardData, DashboardInsight, InsightTone } from '../types/dashboard'
import { getBillableBookings, getChange, getShare } from './dashboardMath'

// Turns the dashboard numbers into a few short sentences for the owner, e.g.
// "Revenue up 12.4% — rides +15.0% and average fare −2.6% vs previous 30 days".
// Each check below gives one insight, or nothing when it has nothing useful to say.

// How many insights the card shows
const MAX_INSIGHTS = 4
// Below this many bookings a percentage says little, so rate-based insights are skipped
const MIN_BOOKINGS_FOR_RATES = 5
// A cancellation rate from here up is worth a warning
const HIGH_CANCELLATION_RATE = 0.1
// Less than this share of the revenue paid is shown as a warning
const LOW_COLLECTION_RATE = 0.8

// 0.124 → "+12.4%", -0.08 → "−8.0%"
function formatSignedPercent(fraction: number): string {
  if (fraction >= 0) {
    return `+${formatPercent(fraction)}`
  }
  return `−${formatPercent(Math.abs(fraction))}`
}

// 17 → "17:00–18:00"
function formatHourSlot(hour: number): string {
  const nextHour = (hour + 1) % 24
  return `${String(hour).padStart(2, '0')}:00–${String(nextHour).padStart(2, '0')}:00`
}

// 1 → "1 day", 5 → "5 days"
function formatDays(days: number): string {
  if (days === 1) {
    return '1 day'
  }
  return `${formatCount(days)} days`
}

// Did revenue go up or down, and was it because of more rides or higher fares?
function getRevenueInsight(data: DashboardData, comparisonLabel: string): DashboardInsight | undefined {
  const current = data.kpis.current
  const previous = data.kpis.previous
  const revenueChange = getChange(current.revenue, previous.revenue)
  if (revenueChange === undefined) {
    return undefined
  }

  let title = `Revenue up ${formatPercent(revenueChange)}`
  let tone: InsightTone = 'positive'
  if (Math.abs(revenueChange) < 0.005) {
    title = 'Revenue unchanged'
    tone = 'neutral'
  } else if (revenueChange < 0) {
    title = `Revenue down ${formatPercent(Math.abs(revenueChange))}`
    tone = 'negative'
  }

  // Revenue = rides × average fare, so these two changes explain the revenue change
  const ridesChange = getChange(getBillableBookings(current), getBillableBookings(previous))
  const fareChange = getChange(current.averageFare, previous.averageFare)
  let text = `${formatPounds(current.revenue)} against ${formatPounds(previous.revenue)} before.`
  if (ridesChange !== undefined && fareChange !== undefined) {
    text = `Rides ${formatSignedPercent(ridesChange)} and average fare ${formatSignedPercent(fareChange)} ${comparisonLabel}.`
  }

  return { key: 'revenue', tone: tone, title: title, text: text }
}

// A warning when many bookings get cancelled
function getCancellationInsight(data: DashboardData): DashboardInsight | undefined {
  const current = data.kpis.current
  if (current.bookings < MIN_BOOKINGS_FOR_RATES || current.cancellationRate < HIGH_CANCELLATION_RATE) {
    return undefined
  }
  return {
    key: 'cancellations',
    tone: 'negative',
    title: `${formatPercent(current.cancellationRate)} of bookings cancelled`,
    text: `${formatCount(current.cancelledBookings)} of ${formatCount(current.bookings)} bookings were cancelled. Worth finding out why.`,
  }
}

// Money from this period's rides that hasn't come in yet
function getCollectionInsight(data: DashboardData): DashboardInsight | undefined {
  const current = data.kpis.current
  if (current.outstanding <= 0) {
    return undefined
  }

  let tone: InsightTone = 'neutral'
  if (current.collectionRate < LOW_COLLECTION_RATE) {
    tone = 'negative'
  }
  return {
    key: 'collection',
    tone: tone,
    title: `${formatPounds(current.outstanding)} still to collect`,
    text: `${formatPercent(current.collectionRate)} of this period's ${formatPounds(current.revenue)} has been paid so far.`,
  }
}

// The weekday and hour with the most pickups
function getBusiestSlotInsight(data: DashboardData): DashboardInsight | undefined {
  let busiestDay = 0
  let busiestHour = 0
  let mostPickups = 0

  for (let day = 0; day < data.demandHeatmap.length; day++) {
    const hours = data.demandHeatmap[day]
    for (let hour = 0; hour < hours.length; hour++) {
      if (hours[hour] > mostPickups) {
        mostPickups = hours[hour]
        busiestDay = day
        busiestHour = hour
      }
    }
  }

  // One ride is not a pattern
  if (mostPickups < 2) {
    return undefined
  }
  return {
    key: 'busiest-slot',
    tone: 'neutral',
    title: `Busiest: ${WEEKDAY_NAMES[busiestDay]}s, ${formatHourSlot(busiestHour)}`,
    text: `${formatCount(mostPickups)} pickups in this slot. Make sure drivers are free then.`,
  }
}

// Do customers book far ahead, or at the last minute?
function getLeadTimeInsight(data: DashboardData): DashboardInsight | undefined {
  let totalBookings = 0
  let lastMinuteBookings = 0
  for (const stat of data.leadTimes.buckets) {
    totalBookings = totalBookings + stat.bookings
    if (stat.bucket === 'same_day' || stat.bucket === 'next_day') {
      lastMinuteBookings = lastMinuteBookings + stat.bookings
    }
  }
  if (totalBookings < MIN_BOOKINGS_FOR_RATES) {
    return undefined
  }

  const lastMinuteShare = getShare(lastMinuteBookings, totalBookings)
  if (lastMinuteShare >= 0.5) {
    return {
      key: 'lead-time',
      tone: 'neutral',
      title: 'Most bookings are last-minute',
      text: `${formatPercent(lastMinuteShare)} come in on the day or the day before pickup. Keep drivers on standby.`,
    }
  }
  return {
    key: 'lead-time',
    tone: 'neutral',
    title: `Customers book ${formatDays(data.leadTimes.medianDays)} ahead`,
    text: `Half of all bookings come in at least ${formatDays(data.leadTimes.medianDays)} before pickup, so there is time to plan drivers.`,
  }
}

// The vehicle that earns the most
function getTopVehicleInsight(data: DashboardData): DashboardInsight | undefined {
  const topVehicle = data.vehicles[0]
  const revenue = data.kpis.current.revenue
  if (!topVehicle || data.vehicles.length < 2 || revenue === 0) {
    return undefined
  }
  return {
    key: 'top-vehicle',
    tone: 'neutral',
    title: `${topVehicle.vehicleName} brings ${formatPercent(getShare(topVehicle.revenue, revenue))} of revenue`,
    text: `${formatCount(topVehicle.bookings)} rides at ${formatFare(topVehicle.averageFare)} on average.`,
  }
}

// How many customers had booked before
function getLoyaltyInsight(data: DashboardData): DashboardInsight | undefined {
  const customers = data.customers
  if (customers.totalCustomers < MIN_BOOKINGS_FOR_RATES) {
    return undefined
  }

  const returningShare = getShare(customers.returningCustomers, customers.totalCustomers)
  if (returningShare >= 0.3) {
    return {
      key: 'loyalty',
      tone: 'positive',
      title: `${formatPercent(returningShare)} of customers came back`,
      text: `${formatCount(customers.returningCustomers)} of ${formatCount(customers.totalCustomers)} customers had booked with you before.`,
    }
  }
  return {
    key: 'loyalty',
    tone: 'neutral',
    title: 'Mostly new customers',
    text: `${formatCount(customers.newCustomers)} of ${formatCount(customers.totalCustomers)} customers are new. A return-trip offer could bring them back.`,
  }
}

// How much of the work is airport transfers
function getAirportInsight(data: DashboardData): DashboardInsight | undefined {
  const rides = getBillableBookings(data.kpis.current)
  if (rides < MIN_BOOKINGS_FOR_RATES || data.airportTrips === 0) {
    return undefined
  }
  return {
    key: 'airport',
    tone: 'neutral',
    title: `Airport transfers are ${formatPercent(getShare(data.airportTrips, rides))} of rides`,
    text: `${formatCount(data.airportTrips)} of ${formatCount(rides)} rides went to or from an airport.`,
  }
}

// The insights for the card, most important first (at most MAX_INSIGHTS)
export function getDashboardInsights(data: DashboardData, comparisonLabel: string): DashboardInsight[] {
  if (data.kpis.current.bookings === 0) {
    return [
      {
        key: 'no-bookings',
        tone: 'neutral',
        title: 'No bookings in this period',
        text: 'Insights show up here once bookings come in. Try a longer date range.',
      },
    ]
  }

  const candidates = [
    getRevenueInsight(data, comparisonLabel),
    getCancellationInsight(data),
    getCollectionInsight(data),
    getBusiestSlotInsight(data),
    getLeadTimeInsight(data),
    getTopVehicleInsight(data),
    getLoyaltyInsight(data),
    getAirportInsight(data),
  ]

  const insights: DashboardInsight[] = []
  for (const insight of candidates) {
    if (insight !== undefined && insights.length < MAX_INSIGHTS) {
      insights.push(insight)
    }
  }
  return insights
}
