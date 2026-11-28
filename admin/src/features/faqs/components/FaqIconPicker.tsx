import { FAQ_ICON_OPTIONS } from '../constants/faqIcons'

type FaqIconPickerProps = {
  // The name of the selected icon
  value: string
  onChange: (iconName: string) => void
}

// A grid of icon buttons. The selected one is highlighted in orange.
export function FaqIconPicker({ value, onChange }: FaqIconPickerProps) {
  return (
    <div role="radiogroup" aria-label="Icon" className="grid grid-cols-5 gap-2 sm:grid-cols-8">
      {FAQ_ICON_OPTIONS.map((option) => {
        const isSelected = option.name === value
        let buttonClasses = 'border-line text-muted hover:border-accent/40 hover:text-ink'
        if (isSelected) {
          buttonClasses = 'border-accent bg-accent/10 text-accent'
        }
        const Icon = option.icon

        return (
          <button
            key={option.name}
            type="button"
            role="radio"
            aria-checked={isSelected}
            title={option.label}
            onClick={() => onChange(option.name)}
            className={`grid h-11 place-items-center rounded-xl border transition-colors ${buttonClasses}`}
          >
            <Icon className="size-5" strokeWidth={1.8} />
            <span className="sr-only">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
