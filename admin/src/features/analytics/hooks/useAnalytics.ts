import { useQuery } from '@tanstack/react-query'
import { getLiveStats, getTrafficSummary } from '../api/analyticsApi'
import { LIVE_REFRESH_MS, SUMMARY_REFRESH_MS } from '../constants/analytics'

// Who is on the website right now. Reloads every 5 seconds by itself, so the page stays live
// without a refresh. (React Query pauses this while the admin tab is in the background.)
export function useLiveStats() {
  return useQuery({
    queryKey: ['analytics', 'live'],
    queryFn: getLiveStats,
    refetchInterval: LIVE_REFRESH_MS,
  })
}

// Totals, top pages and charts. They change slower, so they reload every 30 seconds.
export function useTrafficSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: getTrafficSummary,
    refetchInterval: SUMMARY_REFRESH_MS,
  })
}
