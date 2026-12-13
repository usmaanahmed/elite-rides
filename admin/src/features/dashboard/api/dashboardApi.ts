import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { DashboardData, DateRange } from '../types/dashboard'

// Loads every number and chart on the dashboard for one date range
export async function getDashboard(range: DateRange): Promise<DashboardData> {
  const response = await apiFetch(`/dashboard?range=${range}`)
  return (await readJsonResponse(response)) as DashboardData
}
