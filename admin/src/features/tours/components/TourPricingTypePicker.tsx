import { CarFront, Tag } from 'lucide-react'
import type { TourPricingType } from '../types/tour'

type TourPricingTypePickerProps = {
  // The option that is selected right now
  selectedType: TourPricingType
  // Called with the new type when the admin clicks a card
  onChange: (newType: TourPricingType) => void
}

// The two ways a tour can be priced
const options = [
  {
    value: 'per_vehicle',
    title: 'Price per vehicle',
    description: 'Set a different price for each vehicle',
    icon: CarFront,
  },
  {
    value: 'fixed',
    title: 'Fixed pricing',
    description: 'One price, same for every vehicle',
    icon: Tag,
  },
] as const

// Two cards to choose how the tour is priced. The form shows the matching price section below.
export function TourPricingTypePicker({ selectedType, onChange }: TourPricingTypePickerProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pricing type">
      {options.map((option) => {
        const Icon = option.icon
        const isSelected = selectedType === option.value

        let cardClasses = 'border-line bg-surface-muted hover:border-accent/40'
        let iconClasses = 'bg-surface text-muted'
        if (isSelected) {
          cardClasses = 'border-accent bg-accent-soft'
          iconClasses = 'bg-accent text-white'
        }

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/10 ${cardClasses}`}
          >
            <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${iconClasses}`}>
              <Icon className="size-4.5" strokeWidth={1.75} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink">{option.title}</span>
              <span className="block text-xs text-muted">{option.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
