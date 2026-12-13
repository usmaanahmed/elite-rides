import { Download, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { SegmentedControl } from '../../../shared/components/inputs/SegmentedControl'
import { PageHeader } from '../../../shared/components/PageHeader'
import { LiveVisitorsCard } from '../../analytics/components/LiveVisitorsCard'
import { AddOnsCard } from '../components/AddOnsCard'
import { BookingPipelineCard } from '../components/BookingPipelineCard'
import { CustomerLoyaltyCard } from '../components/CustomerLoyaltyCard'
import { DashboardSkeleton } from '../components/DashboardSkeleton'
import { DemandHeatmapCard } from '../components/DemandHeatmapCard'
import { InsightsCard } from '../components/InsightsCard'
import { KpiTiles } from '../components/KpiTiles'
import { LeadTimeCard } from '../components/LeadTimeCard'
import { NeedsAttentionCard } from '../components/NeedsAttentionCard'
import { PaymentMethodsCard } from '../components/PaymentMethodsCard'
import { PricingHealthCard } from '../components/PricingHealthCard'
import { PromotionsCard } from '../components/PromotionsCard'
import { RevenueTrendCard } from '../components/RevenueTrendCard'
import { SectionHeading } from '../components/SectionHeading'
import { TopCustomersCard } from '../components/TopCustomersCard'
import { TopRoutesCard } from '../components/TopRoutesCard'
import { TripMixCard } from '../components/TripMixCard'
import { UpcomingRidesCard } from '../components/UpcomingRidesCard'
import { VehiclePerformanceCard } from '../components/VehiclePerformanceCard'
import { WelcomeBanner } from '../components/WelcomeBanner'
import { COMPARISON_LABELS, DATE_RANGE_LABELS, DATE_RANGE_OPTIONS } from '../constants/dateRanges'
import { useDashboard } from '../hooks/useDashboard'
import type { DateRange } from '../types/dashboard'
import { getBillableBookings } from '../utils/dashboardMath'
import { exportDashboardCsv } from '../utils/exportDashboardCsv'
import { formatPeriod } from '../utils/formatDashboardDates'
import { getDashboardInsights } from '../utils/getDashboardInsights'

// The admin's home page, in three parts:
// 1. Today: greeting, live website visitors, the week ahead and jobs waiting for the admin
// 2. Performance: revenue, bookings and demand for the chosen date range
// 3. Customers & pricing: who books, what they pay and what they add
export function DashboardPage() {
  const [range, setRange] = useState<DateRange>('30d')
  const dashboardQuery = useDashboard(range)
  const data = dashboardQuery.data

  if (dashboardQuery.isPending) {
    return <DashboardSkeleton />
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <PageHeader title="Dashboard" />
        <Alert
          variant="error"
          title="The dashboard could not be loaded"
          description="Check that the server is running, then try again."
        />
        <Button variant="secondary" icon={RefreshCw} onClick={() => dashboardQuery.refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  const comparisonLabel = COMPARISON_LABELS[range]
  const current = data.kpis.current
  const previous = data.kpis.previous
  const paidRides = getBillableBookings(current)
  const insights = getDashboardInsights(data, comparisonLabel)

  // While a new date range loads, the old numbers stay on screen but fade a little
  let rangeContentClassName = 'space-y-3 transition-opacity duration-300 sm:space-y-5'
  if (dashboardQuery.isPlaceholderData) {
    rangeContentClassName = rangeContentClassName + ' opacity-60'
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ----- Today (the date range doesn't change this part) ----- */}
      <section aria-label="Today" className="space-y-3 sm:space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
          <WelcomeBanner upcoming={data.upcoming} className="xl:col-span-2" />
          <LiveVisitorsCard />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
          <UpcomingRidesCard upcoming={data.upcoming} today={data.today} className="xl:col-span-2" />
          <NeedsAttentionCard actionItems={data.actionItems} network={data.network} />
        </div>
      </section>

      {/* ----- Performance ----- */}
      <section className="space-y-4">
        <SectionHeading
          title="Performance"
          description={`${formatPeriod(data.period)} · compared with ${formatPeriod(data.previousPeriod)}`}
          actions={
            <>
              {/* The date range applies to everything below this heading */}
              <SegmentedControl
                label="Date range"
                options={DATE_RANGE_OPTIONS}
                value={range}
                onChange={(value) => setRange(value as DateRange)}
                className="w-full sm:w-auto"
              />
              <Button variant="secondary" icon={Download} onClick={() => exportDashboardCsv(data)}>
                Export CSV
              </Button>
            </>
          }
        />

        {dashboardQuery.isError && (
          <Alert
            variant="error"
            title="The latest numbers could not be loaded"
            description="You are seeing the last numbers that loaded. The dashboard tries again every minute."
          />
        )}

        <div className={rangeContentClassName}>
          <KpiTiles current={current} previous={previous} trend={data.trend} comparisonLabel={comparisonLabel} />

          <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
            <RevenueTrendCard
              trend={data.trend}
              unit={data.trendUnit}
              current={current}
              previous={previous}
              comparisonLabel={comparisonLabel}
              className="xl:col-span-2"
            />
            <InsightsCard insights={insights} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <BookingPipelineCard statuses={data.statuses} kpis={current} />
            <PaymentMethodsCard paymentMethods={data.paymentMethods} kpis={current} />
            <LeadTimeCard leadTimes={data.leadTimes} className="lg:col-span-2 xl:col-span-1" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
            <DemandHeatmapCard heatmap={data.demandHeatmap} className="xl:col-span-2" />
            <TripMixCard tripTypes={data.tripTypes} airportTrips={data.airportTrips} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
            <VehiclePerformanceCard vehicles={data.vehicles} totalRevenue={current.revenue} className="xl:col-span-2" />
            <TopRoutesCard routes={data.topRoutes} totalBookings={paidRides} />
          </div>
        </div>
      </section>

      {/* ----- Customers & pricing ----- */}
      <section className="space-y-4">
        <SectionHeading
          title="Customers & pricing"
          description={`Who books, what they pay and what they add, over ${DATE_RANGE_LABELS[range]}`}
        />

        <div className={rangeContentClassName}>
          <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
            <CustomerLoyaltyCard customers={data.customers} current={current} previous={previous} />
            <TopCustomersCard customers={data.customers.topCustomers} className="xl:col-span-2" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <PricingHealthCard current={current} previous={previous} />
            <AddOnsCard extras={data.extras} totalRides={paidRides} />
            <PromotionsCard coupons={data.coupons} totalRides={paidRides} className="lg:col-span-2 xl:col-span-1" />
          </div>
        </div>
      </section>
    </div>
  )
}
