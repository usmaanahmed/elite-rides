import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Logo } from '../brand/Logo'
import { DesktopNav } from './header/DesktopNav'
import { HeaderPhone } from './header/HeaderPhone'
import { MobileMenu } from './MobileMenu'

// Top bar of the website: a floating glass bar with the logo, the menu (with "Transfers" and "Tours" mega menus)
// and the phone number. On phones and tablets the menu moves into a drop-down behind the menu button.
// A soft dark fade sits behind it, so it stays readable on top of the hero image.
// A little shorter on short laptop screens (`short:h-16`), so the hero fits on one screen.
export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  function toggleMenu(): void {
    setIsMenuOpen(!isMenuOpen)
  }

  function closeMenu(): void {
    setIsMenuOpen(false)
  }

  return (
    <header className="relative z-30 pt-2 sm:pt-5 short:pt-3">
      {/* Soft dark fade behind the header so the links stay readable on top of the fireworks image.
          It reaches a little below the header and fades out slowly in steps, so there is no hard edge. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-16 top-0 -z-10 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0.55)_40%,rgba(0,0,0,0.3)_70%,rgba(0,0,0,0.1)_88%,transparent_100%)]" />

      {/* `relative` so the mega menu box lines up with this bar */}
      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* The glass bar. The thin white inner line at the top gives it a polished glass edge. */}
        <div className="flex h-16 items-center justify-between gap-4 rounded-2xl border border-white/10 bg-night/45 pl-2 pr-2 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl sm:h-[72px] sm:pl-3 lg:h-[76px] lg:rounded-[26px] short:h-16">
          <div className="shrink-0">
            <Logo />
          </div>

          <DesktopNav />

          <div className="flex items-center gap-2">
            <HeaderPhone />
            {/* Menu button, only on phones and tablets */}
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              className="grid size-11 place-items-center rounded-xl border border-white/15 bg-white/4 text-white transition-colors hover:bg-white/10 lg:hidden"
            >
              {isMenuOpen ? <X className="size-5" strokeWidth={2} /> : <Menu className="size-5" strokeWidth={2} />}
            </button>
          </div>
        </div>

        {isMenuOpen && <MobileMenu onClose={closeMenu} />}
      </div>
    </header>
  )
}
