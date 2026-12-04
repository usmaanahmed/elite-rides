import { AIRPORT_ROUTE_STEPS } from '../../constants/airportRouteSteps'

// "How it works": three numbered cards side by side (one under the other on phones)
export function AirportRouteSteps() {
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {AIRPORT_ROUTE_STEPS.map((step, index) => {
        const Icon = step.icon
        return (
          <li key={step.title} className="rounded-3xl bg-white/3 p-6 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-accent">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </span>
              <span className="text-sm font-semibold text-white/25 tabular-nums">0{index + 1}</span>
            </div>
            <p className="mt-5 font-semibold text-white">{step.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-white/55">{step.description}</p>
          </li>
        )
      })}
    </ol>
  )
}
