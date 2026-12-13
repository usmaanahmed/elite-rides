type MeterRowProps = {
  label: string
  // The main number on the right, already formatted, e.g. "24"
  value: string
  // Smaller grey text after the value, e.g. "32.0%"
  detail?: string
  // Smaller grey line under the label, e.g. "£1,240 revenue"
  caption?: string
  // How full the bar is, from 0 to 1
  fill: number
  // Tailwind class for the bar's colour
  barClassName?: string
  // Tailwind class for a small colour square before the label (for rows that match a chart)
  swatchClassName?: string
}

// One row of a ranked list: label and number on top, a thin bar underneath.
//
//   Saloon                24  32.0%
//   ████████████░░░░░░░░░░░░░░░
export function MeterRow({
  label,
  value,
  detail,
  caption,
  fill,
  barClassName = 'bg-chart-1',
  swatchClassName,
}: MeterRowProps) {
  // Keep the bar between empty and full, and give a tiny value at least a visible sliver
  let width = Math.min(Math.max(fill, 0), 1) * 100
  if (fill > 0 && width < 2) {
    width = 2
  }

  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            {swatchClassName && <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-[3px] ${swatchClassName}`} />}
            <span className="truncate">{label}</span>
          </p>
          {caption && <p className="mt-0.5 truncate text-xs text-muted">{caption}</p>}
        </div>
        <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
          {value}
          {detail && <span className="ml-1.5 text-xs font-medium text-muted">{detail}</span>}
        </p>
      </div>

      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/6">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${barClassName}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </li>
  )
}
