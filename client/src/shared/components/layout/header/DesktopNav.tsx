import { useEffect, useRef, useState } from 'react'
import type { FocusEvent, PointerEvent } from 'react'
import { MEGA_MENU_ITEMS, NAV_LINKS } from '../../../constants/navigation'
import type { MegaMenuId } from '../../../types/navigation'
import { CitiesMegaMenu } from './CitiesMegaMenu'
import { FleetMegaMenu } from './FleetMegaMenu'
import { MegaMenuPanel } from './MegaMenuPanel'
import { MenuLink } from './MenuLink'
import { NAV_ITEM_CLASSES, NavTrigger } from './NavTrigger'
import { AirportsMegaMenu, PortsMegaMenu, StationsMegaMenu } from './PlaceMegaMenus'
import { ToursMegaMenu } from './ToursMegaMenu'

// How long (milliseconds) the menu stays open after the mouse leaves it,
// so moving the mouse at an angle towards the menu box doesn't close it by accident
const CLOSE_DELAY = 180

// Desktop menu (large screens only): Airports, Stations, Ports, Tours, Fleet and Cities each open a mega menu
// (with a card slider inside), the rest are plain links.
// With a mouse the mega menu opens on hover. With touch or keyboard it opens on click / Enter.
// It closes when the mouse leaves, on Escape, on a click outside, or when focus moves out of the menu.
export function DesktopNav() {
  const [openMenuId, setOpenMenuId] = useState<MegaMenuId>('')
  const navRef = useRef<HTMLElement>(null)
  const closeTimerRef = useRef(0)
  // How the last menu button was pressed ("mouse", "touch", "pen"), or '' for keyboard
  const lastPressTypeRef = useRef('')

  function cancelClose(): void {
    window.clearTimeout(closeTimerRef.current)
  }

  function showMenu(menuId: MegaMenuId): void {
    cancelClose()
    setOpenMenuId(menuId)
  }

  function closeMenu(): void {
    cancelClose()
    setOpenMenuId('')
  }

  function closeMenuSoon(): void {
    cancelClose()
    closeTimerRef.current = window.setTimeout(closeMenu, CLOSE_DELAY)
  }

  function rememberPressType(pointerType: string): void {
    lastPressTypeRef.current = pointerType
  }

  // With a mouse the menu is already open from hovering, so a click keeps it open.
  // With touch or keyboard a click opens it, and a second click closes it.
  function handleTriggerClick(menuId: MegaMenuId): void {
    const pressedWithMouse = lastPressTypeRef.current === 'mouse'
    lastPressTypeRef.current = ''

    if (pressedWithMouse) {
      showMenu(menuId)
    } else if (openMenuId === menuId) {
      closeMenu()
    } else {
      showMenu(menuId)
    }
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>): void {
    if (event.pointerType === 'mouse') {
      closeMenuSoon()
    }
  }

  // Keyboard users: close the menu when Tab moves focus outside of it
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const nextFocused = event.relatedTarget
    if (nextFocused instanceof Node && navRef.current?.contains(nextFocused)) {
      return
    }
    closeMenu()
  }

  // While a menu is open: Escape closes it, and so does a click/tap anywhere outside the menu
  useEffect(() => {
    if (openMenuId === '') {
      return
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setOpenMenuId('')
      }
    }

    function handlePointerDownOutside(event: globalThis.PointerEvent): void {
      const clicked = event.target
      if (clicked instanceof Node && navRef.current?.contains(clicked)) {
        return
      }
      setOpenMenuId('')
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDownOutside)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDownOutside)
    }
  }, [openMenuId])

  // Stop a waiting close timer when the header goes away (e.g. moving to another page)
  useEffect(() => {
    return () => window.clearTimeout(closeTimerRef.current)
  }, [])

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      onPointerEnter={cancelClose}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
      className="hidden self-stretch lg:flex"
    >
      <ul className="flex items-center gap-0.5">
        {MEGA_MENU_ITEMS.map((item) => (
          <li key={item.id} className="flex items-center">
            <NavTrigger
              label={item.label}
              panelId={'mega-menu-' + item.id}
              isOpen={openMenuId === item.id}
              onMouseHover={() => showMenu(item.id)}
              onPress={rememberPressType}
              onClick={() => handleTriggerClick(item.id)}
            />
          </li>
        ))}
        {NAV_LINKS.map((link) => (
          <li key={link.href} className="flex items-center">
            {/* Moving the mouse onto a plain link closes any open mega menu */}
            <MenuLink href={link.href} onPointerEnter={closeMenu} className={NAV_ITEM_CLASSES}>
              {link.label}
            </MenuLink>
          </li>
        ))}
      </ul>

      {openMenuId !== '' && (
        <MegaMenuPanel id={'mega-menu-' + openMenuId} label={getMenuLabel(openMenuId)}>
          <MegaMenuContent menuId={openMenuId} onLinkClick={closeMenu} />
        </MegaMenuPanel>
      )}
    </nav>
  )
}

// Button text of a mega menu, e.g. "Airports" (used as the open box's name for screen readers)
function getMenuLabel(menuId: MegaMenuId): string {
  for (const item of MEGA_MENU_ITEMS) {
    if (item.id === menuId) {
      return item.label
    }
  }
  return ''
}

type MegaMenuContentProps = {
  menuId: MegaMenuId
  onLinkClick: () => void
}

// Picks the content of the open mega menu
function MegaMenuContent({ menuId, onLinkClick }: MegaMenuContentProps) {
  if (menuId === 'airports') {
    return <AirportsMegaMenu onLinkClick={onLinkClick} />
  }
  if (menuId === 'stations') {
    return <StationsMegaMenu onLinkClick={onLinkClick} />
  }
  if (menuId === 'ports') {
    return <PortsMegaMenu onLinkClick={onLinkClick} />
  }
  if (menuId === 'tours') {
    return <ToursMegaMenu onLinkClick={onLinkClick} />
  }
  if (menuId === 'fleet') {
    return <FleetMegaMenu onLinkClick={onLinkClick} />
  }
  if (menuId === 'cities') {
    return <CitiesMegaMenu onLinkClick={onLinkClick} />
  }
  return null
}
