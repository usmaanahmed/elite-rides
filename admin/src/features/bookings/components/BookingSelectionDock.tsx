import { Trash2, X } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'

type BookingSelectionDockProps = {
  selectedCount: number
  onDelete: () => void
  onClear: () => void
}

// A bar pinned to the bottom of the screen. It shows only while some bookings are ticked.
export function BookingSelectionDock({ selectedCount, onDelete, onClear }: BookingSelectionDockProps) {
  if (selectedCount === 0) return null

  return (
    <div className="fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-[0_12px_32px_-8px_rgba(16,24,40,0.3)]">
        <span className="text-sm font-semibold text-ink">{selectedCount} selected</span>
        <Button variant="secondary" icon={X} onClick={onClear}>
          Clear
        </Button>
        <Button icon={Trash2} onClick={onDelete}>
          Delete
        </Button>
      </div>
    </div>
  )
}
