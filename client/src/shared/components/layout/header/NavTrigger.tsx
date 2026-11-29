import { ChevronDown } from 'lucide-react'
import type { PointerEvent } from 'react'

type NavTriggerProps = {
  label: string
  // id of the mega menu box this button opens
  panelId: string
  isOpen: boolean
  // Called when a mouse moves over the button (touch screens don't hover)
  onMouseHover: () => void
  // Called on press, with how it was pressed: "mouse", "touch" or "pen"
  onPress: (pointerType: string) => void
  onClick: () => void
}

// Shared look of every top-level item in the desktop menu (buttons and plain links)
export const NAV_ITEM_CLASSES =
  'inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-medium text-white/85 transition-colors hover:bg-white/7 hover:text-white'

// A menu button with a small arrow that opens a mega menu (e.g. "Transfers")
export function NavTrigger({ label, panelId, isOpen, onMouseHover, onPress, onClick }: NavTriggerProps) {
  function handlePointerEnter(event: PointerEvent<HTMLButtonElement>): void {
    if (event.pointerType === 'mouse') {
      onMouseHover()
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>): void {
    onPress(event.pointerType)
  }

  let stateClasses = ''
  if (isOpen) {
    stateClasses = 'bg-white/9 text-white'
  }

  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={panelId}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onClick={onClick}
      className={NAV_ITEM_CLASSES + ' ' + stateClasses}
    >
      {label}
      <ChevronDown
        className={isOpen ? 'size-3.5 rotate-180 text-accent-bright transition-transform duration-300' : 'size-3.5 text-white/50 transition-transform duration-300'}
        strokeWidth={2.25}
      />
    </button>
  )
}
