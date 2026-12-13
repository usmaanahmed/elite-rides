import {
  AlarmClock,
  Building2,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  CreditCard,
  MessageSquareQuote,
  UserPlus,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { ROUTES } from '../../../shared/constants/routes'
import { formatCount, formatPounds } from '../../../shared/utils/formatNumbers'
import type { ActionItems, NetworkSummary } from '../types/dashboard'

type NeedsAttentionCardProps = {
  actionItems: ActionItems
  network: NetworkSummary
  className?: string
}

type AttentionItem = {
  key: string
  count: number
  title: string
  description: string
  icon: LucideIcon
  // Urgent jobs are shown in red
  isUrgent: boolean
  // The page where the admin can deal with it
  link: string
}

type NetworkStatProps = {
  label: string
  value: string
  detail?: string
}

// Every job the admin might need to do, most urgent first. Jobs with nothing waiting are left out.
function getAttentionItems(actionItems: ActionItems): AttentionItem[] {
  const allItems: AttentionItem[] = [
    {
      key: 'unconfirmedSoon',
      count: actionItems.unconfirmedSoon,
      title: 'Pickups not confirmed',
      description: 'Today or tomorrow, still waiting',
      icon: AlarmClock,
      isUrgent: true,
      link: ROUTES.bookings,
    },
    {
      key: 'unpaidCompletedRides',
      count: actionItems.unpaidCompletedRides,
      title: 'Unpaid finished rides',
      description: `${formatPounds(actionItems.unpaidCompletedBalance)} still owed`,
      icon: Wallet,
      isUrgent: true,
      link: ROUTES.bookings,
    },
    {
      key: 'quotesToAnswer',
      count: actionItems.quotesToAnswer,
      title: 'Quotes to answer',
      description: 'Customers waiting for a price',
      icon: MessageSquareQuote,
      isUrgent: false,
      link: ROUTES.bookings,
    },
    {
      key: 'awaitingPayment',
      count: actionItems.awaitingPayment,
      title: 'Awaiting payment',
      description: `${formatPounds(actionItems.awaitingPaymentValue)} not paid yet`,
      icon: CreditCard,
      isUrgent: false,
      link: ROUTES.bookings,
    },
    {
      key: 'ridesToClose',
      count: actionItems.ridesToClose,
      title: 'Rides to close',
      description: 'Past pickup, still confirmed',
      icon: ClipboardCheck,
      isUrgent: false,
      link: ROUTES.bookings,
    },
    {
      key: 'driverApplications',
      count: actionItems.driverApplications,
      title: 'Driver applications',
      description: 'Waiting for your approval',
      icon: UserPlus,
      isUrgent: false,
      link: ROUTES.drivers,
    },
    {
      key: 'supplierRegistrations',
      count: actionItems.supplierRegistrations,
      title: 'Supplier sign-ups',
      description: 'Waiting for your approval',
      icon: Building2,
      isUrgent: false,
      link: ROUTES.suppliers,
    },
  ]

  return allItems.filter((item) => item.count > 0)
}

// One small number in the footer, e.g. "Drivers 5 of 7 approved"
function NetworkStat({ label, value, detail }: NetworkStatProps) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[11px] font-medium text-muted">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold tabular-nums text-ink">
        {value}
        {detail && <span className="ml-1 text-xs font-medium text-muted">{detail}</span>}
      </p>
    </div>
  )
}

// The admin's to-do list: quotes, payments and sign-ups that are waiting right now,
// plus a quick count of drivers, suppliers, vehicles and coupons
export function NeedsAttentionCard({ actionItems, network, className = '' }: NeedsAttentionCardProps) {
  const items = getAttentionItems(actionItems)

  let openJobs = 0
  for (const item of items) {
    openJobs = openJobs + item.count
  }

  return (
    <ChartCard
      title="Needs attention"
      description="Jobs waiting for you right now"
      className={className}
      action={
        openJobs > 0 && (
          <span className="rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-danger">
            {formatCount(openJobs)} open
          </span>
        )
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-success-soft px-4 py-8 text-center">
          <CircleCheck className="size-8 text-success" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-semibold text-ink">All caught up</p>
          <p className="mt-1 text-xs text-muted">Nothing is waiting for you right now.</p>
        </div>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon
            let iconClassName = 'bg-accent-soft text-accent'
            let countClassName = 'bg-surface-muted text-ink ring-1 ring-inset ring-line'
            if (item.isUrgent) {
              iconClassName = 'bg-danger-soft text-danger'
              countClassName = 'bg-danger-soft text-danger'
            }

            return (
              <li key={item.key}>
                <Link
                  to={item.link}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-nav-hover"
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${iconClassName}`}>
                    <Icon className="size-4" strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{item.title}</span>
                    <span className="block truncate text-xs text-muted">{item.description}</span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${countClassName}`}>
                    {formatCount(item.count)}
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted/50 transition-transform group-hover:translate-x-0.5 group-hover:text-muted"
                    strokeWidth={2}
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {/* mt-auto keeps the network numbers at the bottom of the card */}
      <div className="mt-auto pt-5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4">
          <NetworkStat
            label="Drivers"
            value={formatCount(network.approvedDrivers)}
            detail={`of ${formatCount(network.totalDrivers)} approved`}
          />
          <NetworkStat
            label="Suppliers"
            value={formatCount(network.approvedSuppliers)}
            detail={`of ${formatCount(network.totalSuppliers)} approved`}
          />
          <NetworkStat label="Vehicle types" value={formatCount(network.vehicleTypes)} />
          <NetworkStat label="Active coupons" value={formatCount(network.activeCoupons)} />
        </div>
      </div>
    </ChartCard>
  )
}
