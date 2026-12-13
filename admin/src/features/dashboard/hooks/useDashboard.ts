import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getDashboard } from '../api/dashboardApi'
import type { DateRange } from '../types/dashboard'

// Reload every minute, so "today", "needs attention" and the upcoming rides stay fresh
const DASHBOARD_REFRESH_MS = 60 * 1000

// Loads the dashboard for a date range. Reloads when the range changes.
export function useDashboard(range: DateRange) {
  return useQuery({
    queryKey: ['dashboard', range],
    queryFn: () => getDashboard(range),
    // While a new range loads, keep showing the old numbers instead of a blank page
    placeholderData: keepPreviousData,
    refetchInterval: DASHBOARD_REFRESH_MS,
  })
}
