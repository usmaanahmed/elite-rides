import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { LiveStats, TrafficSummary } from '../types/analytics'

// Who is on the website right now
export async function getLiveStats(): Promise<LiveStats> {
  const response = await apiFetch('/analytics/live')
  return (await readJsonResponse(response)) as LiveStats
}

// Page views for today, this month and all time, plus the chart data
export async function getTrafficSummary(): Promise<TrafficSummary> {
  const response = await apiFetch('/analytics/summary')
  return (await readJsonResponse(response)) as TrafficSummary
}
