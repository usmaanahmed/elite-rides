import { Lightbulb, Sparkles, TrendingUp, TriangleAlert, type LucideIcon } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import type { DashboardInsight, InsightTone } from '../types/dashboard'

type InsightsCardProps = {
  insights: DashboardInsight[]
  className?: string
}

// The icon and colours for each kind of insight. The icon means it never relies on colour alone.
const TONE_ICONS: Record<InsightTone, LucideIcon> = {
  positive: TrendingUp,
  negative: TriangleAlert,
  neutral: Lightbulb,
}

const TONE_CLASSES: Record<InsightTone, string> = {
  positive: 'bg-success-soft text-success',
  negative: 'bg-danger-soft text-danger',
  neutral: 'bg-accent-soft text-accent',
}

// A few short sentences that explain the numbers, e.g. "Revenue up 12.4%"
export function InsightsCard({ insights, className = '' }: InsightsCardProps) {
  return (
    <ChartCard
      title="Insights"
      description="What the numbers are saying"
      className={className}
      action={
        <span className="grid size-8 place-items-center rounded-xl bg-accent-soft text-accent">
          <Sparkles className="size-4" strokeWidth={2} />
        </span>
      }
    >
      <ul className="space-y-2.5">
        {insights.map((insight) => {
          const Icon = TONE_ICONS[insight.tone]
          return (
            <li key={insight.key} className="flex gap-3 rounded-xl border border-line bg-surface-muted p-3.5">
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${TONE_CLASSES[insight.tone]}`}>
                <Icon className="size-4" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{insight.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{insight.text}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </ChartCard>
  )
}
