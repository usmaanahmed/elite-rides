import { CarFront } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import { formatFare } from '../../bookings/utils/formatBookingValues'
import type { VehicleStat } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'
import { DashboardTable, type DashboardTableColumn } from './DashboardTable'

type VehiclePerformanceCardProps = {
  vehicles: VehicleStat[]
  // The period's total revenue, to work out each vehicle's share
  totalRevenue: number
  className?: string
}

// Passengers per ride with one decimal, e.g. 2.4
function getPassengersPerRide(vehicle: VehicleStat): number {
  return Math.round(getShare(vehicle.passengers, vehicle.bookings) * 10) / 10
}

// A sortable table of how each vehicle type performs: rides, revenue and its share, average fare
export function VehiclePerformanceCard({ vehicles, totalRevenue, className = '' }: VehiclePerformanceCardProps) {
  if (vehicles.length === 0) {
    return (
      <ChartCard title="Vehicle performance" description="Rides and revenue per vehicle type" className={className}>
        <CardEmptyState icon={CarFront} title="No rides yet" description="Each vehicle's rides and revenue will show here." />
      </ChartCard>
    )
  }

  const columns: DashboardTableColumn<VehicleStat>[] = [
    {
      key: 'vehicle',
      header: 'Vehicle',
      getValue: (vehicle) => vehicle.vehicleName,
      render: (vehicle) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-muted ring-1 ring-line">
            <CarFront className="size-4" strokeWidth={2} />
          </span>
          <span className="truncate font-medium text-ink">{vehicle.vehicleName}</span>
        </div>
      ),
    },
    {
      key: 'rides',
      header: 'Rides',
      getValue: (vehicle) => vehicle.bookings,
      render: (vehicle) => <span className="tabular-nums">{formatCount(vehicle.bookings)}</span>,
      align: 'right',
    },
    {
      key: 'revenue',
      header: 'Revenue',
      getValue: (vehicle) => vehicle.revenue,
      render: (vehicle) => {
        const share = getShare(vehicle.revenue, totalRevenue)
        return (
          <div className="flex items-center justify-end gap-3">
            {/* The vehicle's share of all revenue, as a thin bar */}
            <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-ink/6 sm:block">
              <div className="h-full rounded-full bg-chart-1" style={{ width: `${share * 100}%` }} />
            </div>
            <div className="text-right">
              <p className="font-semibold tabular-nums">{formatPounds(vehicle.revenue)}</p>
              <p className="text-xs tabular-nums text-muted">{formatPercent(share)}</p>
            </div>
          </div>
        )
      },
      align: 'right',
    },
    {
      key: 'averageFare',
      header: 'Avg fare',
      getValue: (vehicle) => vehicle.averageFare,
      render: (vehicle) => <span className="tabular-nums">{formatFare(vehicle.averageFare)}</span>,
      align: 'right',
    },
    {
      key: 'passengers',
      header: 'Pax / ride',
      getValue: (vehicle) => getPassengersPerRide(vehicle),
      render: (vehicle) => <span className="tabular-nums text-muted">{getPassengersPerRide(vehicle)}</span>,
      align: 'right',
      className: 'hidden md:table-cell',
    },
  ]

  return (
    <ChartCard title="Vehicle performance" description="Rides and revenue per vehicle type" className={className}>
      <DashboardTable
        label="Vehicle performance"
        rows={vehicles}
        columns={columns}
        getRowKey={(vehicle) => vehicle.vehicleName}
        initialSort={{ columnKey: 'revenue', direction: 'desc' }}
      />
    </ChartCard>
  )
}
