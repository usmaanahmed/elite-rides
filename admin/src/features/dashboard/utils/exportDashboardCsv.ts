import { downloadCsv } from '../../../shared/utils/downloadCsv'
import type { DashboardData } from '../types/dashboard'

// Downloads the dashboard's trend as a CSV file (opens in Excel): one row per day,
// or per month for the 12 month view, next to the matching day or month before
export function exportDashboardCsv(data: DashboardData): void {
  const header = [
    'Date',
    'Bookings',
    'Paid rides',
    'Completed',
    'Cancelled',
    'Customers',
    'Revenue (GBP)',
    'Collected (GBP)',
    'Previous date',
    'Previous bookings',
    'Previous revenue (GBP)',
  ]

  const rows: (string | number)[][] = []
  for (const point of data.trend) {
    rows.push([
      point.key,
      point.bookings,
      point.billableBookings,
      point.completedRides,
      point.cancelledBookings,
      point.customers,
      point.revenue,
      point.collected,
      point.previousKey,
      point.previousBookings,
      point.previousRevenue,
    ])
  }

  downloadCsv(`elite-rides-dashboard-${data.range}-${data.today}.csv`, header, rows)
}
