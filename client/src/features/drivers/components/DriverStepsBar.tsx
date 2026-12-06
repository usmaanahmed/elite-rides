const STEPS: string[] = ['Personal Details', 'Driving Information', 'Documents', 'Review & Submit']

type DriverStepsBarProps = {
  // Number of the step the driver is on (1 to 4)
  currentStep: number
}

// The 4 numbered steps at the top of the page
export function DriverStepsBar({ currentStep }: DriverStepsBarProps) {
  return (
    <ol className="flex items-start justify-between gap-2">
      {STEPS.map((label, index) => {
        const stepNumber = index + 1
        let circleClasses = 'border-white/30 text-white/70'
        if (stepNumber === currentStep) {
          circleClasses = 'border-accent bg-accent text-white'
        }
        return (
          <li key={label} className="flex flex-1 flex-col items-center gap-2 text-center">
            <span className={'flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold ' + circleClasses}>
              {stepNumber}
            </span>
            <span className="text-[11px] font-medium text-white/80 sm:text-xs">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
