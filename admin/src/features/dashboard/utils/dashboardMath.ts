import type { DashboardKpis } from '../types/dashboard'

// Small number helpers for the dashboard

// Bookings that bring in money: pending, confirmed and completed (cancelled ones left out)
export function getBillableBookings(kpis: DashboardKpis): number {
  return kpis.bookings - kpis.cancelledBookings
}

// How much a number changed, as a fraction: 110 vs 100 → 0.1 (+10%).
// Gives undefined when there is nothing to compare with (the previous value is 0),
// so the card shows no badge instead of a misleading "+0%".
export function getChange(current: number, previous: number): number | undefined {
  if (previous === 0) {
    return undefined
  }
  return (current - previous) / previous
}

// A part of a total as a fraction, e.g. 25 of 200 → 0.125. Safe when the total is 0.
export function getShare(part: number, total: number): number {
  if (total === 0) {
    return 0
  }
  return part / total
}
