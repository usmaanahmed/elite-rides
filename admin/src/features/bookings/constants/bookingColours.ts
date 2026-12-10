import type { BookingStatus, PaymentStatus } from '../types/booking'

// Tailwind classes for one coloured badge: the pill itself and the small dot inside it
export type BadgeColours = {
  badge: string
  dot: string
}

// Each booking status has its own colour, so the table can be scanned at a glance
export const BOOKING_STATUS_COLOURS: Record<BookingStatus, BadgeColours> = {
  quote_requested: {
    badge: 'bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-300',
    dot: 'bg-violet-500',
  },
  pending: {
    badge: 'bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  confirmed: {
    badge: 'bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  completed: {
    badge: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  cancelled: {
    badge: 'bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
}

// "pending" here means unpaid, so it stays grey (cash jobs are unpaid until the ride)
export const PAYMENT_STATUS_COLOURS: Record<PaymentStatus, BadgeColours> = {
  pending: {
    badge: 'bg-surface-muted text-muted ring-line',
    dot: 'bg-muted',
  },
  partially_paid: {
    badge: 'bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  paid: {
    badge: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
}
