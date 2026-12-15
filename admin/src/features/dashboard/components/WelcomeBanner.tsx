import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '../../../shared/constants/routes'
import { formatCount, formatPounds } from '../../../shared/utils/formatNumbers'
import type { UpcomingSummary } from '../types/dashboard'

type WelcomeBannerProps = {
  upcoming: UpcomingSummary
  className?: string
}

type BannerStatProps = {
  label: string
  value: string
  detail?: string
}

// One number in the banner's bottom row
function BannerStat({ label, value, detail }: BannerStatProps) {
  return (
    <div className="min-w-0">
      <p className="truncate text-xs font-medium text-white/55">{label}</p>
      <p className="mt-1 truncate text-xl font-semibold tracking-tight tabular-nums text-white sm:text-2xl">
        {value}
        {detail && <span className="ml-1.5 text-xs font-medium tracking-normal text-white/55">{detail}</span>}
      </p>
    </div>
  )
}

// A big orange tile with a small drawing of growing bars and a rising line.
// It is only decoration, so screen readers skip it.
function BannerChartIcon() {
  return (
    <div aria-hidden="true" className="relative">
      {/* Soft orange glow behind the tile */}
      <div className="absolute -inset-4 -z-10 rounded-[36px] bg-accent/35 blur-2xl" />

      <div className="relative grid size-20 place-items-center overflow-hidden rounded-3xl bg-linear-to-br from-[#ff9a4d] via-accent to-[#c2410c] text-white shadow-[0_20px_40px_-14px_rgba(252,98,3,0.85)] ring-1 ring-inset ring-white/25 sm:size-24">
        {/* Shiny light on the top half of the tile */}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/25 to-transparent" />

        <svg viewBox="0 0 48 48" fill="none" className="relative size-12 drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)] sm:size-14">
          {/* Four bars, each taller than the one before */}
          <rect x="6" y="30" width="7" height="12" rx="2" fill="currentColor" fillOpacity="0.45" />
          <rect x="16" y="24" width="7" height="18" rx="2" fill="currentColor" fillOpacity="0.6" />
          <rect x="26" y="18" width="7" height="24" rx="2" fill="currentColor" fillOpacity="0.8" />
          <rect x="36" y="11" width="7" height="31" rx="2" fill="currentColor" />

          {/* Rising trend line with a dot at each point */}
          <polyline
            points="9.5,22 19.5,16 29.5,11 39.5,4"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="22" r="2" fill="currentColor" />
          <circle cx="19.5" cy="16" r="2" fill="currentColor" />
          <circle cx="29.5" cy="11" r="2" fill="currentColor" />
          <circle cx="39.5" cy="4" r="3" fill="#ffffff" stroke="#fc6203" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  )
}

// The dark welcome card at the top of the dashboard: a big chart icon,
// the two most used buttons, and the upcoming numbers.
// It stays dark in light mode too, so the top of the page always looks the same.
export function WelcomeBanner({ upcoming, className = '' }: WelcomeBannerProps) {
  // The first upcoming day is always today
  const todayStats = upcoming.days[0]
  let pickupsToday = 0
  let valueToday = 0
  if (todayStats) {
    pickupsToday = todayStats.confirmed + todayStats.awaiting
    valueToday = todayStats.value
  }

  return (
    <section
      className={`relative isolate overflow-hidden rounded-2xl bg-[#0d1017] p-5 text-white shadow-[0_24px_48px_-28px_rgba(13,16,23,0.7)] ring-1 ring-white/10 sm:p-7 ${className}`}
    >
      {/* Decoration only: soft orange glows and a thin light line along the top edge */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 -z-10 size-96 rounded-full bg-accent/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/4 -z-10 size-72 rounded-full bg-accent/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/30 to-transparent" />

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <BannerChartIcon />

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            to={ROUTES.newBooking}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-strong px-4 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(252,98,3,0.8)] transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="size-4" strokeWidth={2.25} />
            New booking
          </Link>
          <Link
            to={ROUTES.bookings}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/8 px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/14"
          >
            All bookings
            <ArrowUpRight className="size-4" strokeWidth={2} />
          </Link>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-white/10 pt-5 sm:grid-cols-4">
        <BannerStat label="Pickups today" value={formatCount(pickupsToday)} />
        <BannerStat label="Booked today" value={formatPounds(valueToday)} />
        <BannerStat label="Next 7 days" value={formatPounds(upcoming.next7DaysValue)} />
        <BannerStat label="Next 30 days" value={formatPounds(upcoming.next30DaysValue)} />
      </div>
    </section>
  )
}
