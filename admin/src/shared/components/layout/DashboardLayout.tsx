import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import {
  footerNavigation,
  getNavItemLabel,
  mainNavigation,
  mobileTabs,
  quickActions,
} from '../../constants/navigation'
import { getPermissionModuleForPath } from '../../constants/routePermissions'
import { ROUTES } from '../../constants/routes'
import { useTheme } from '../../hooks/useTheme'
import { NoAccessPage } from '../../pages/NoAccessPage'
import { filterItems, filterQuickActions, filterSections } from '../../utils/filterNavigationByPermission'
import { BottomNavBar } from '../mobile/BottomNavBar'
import { MobileMenuSheet } from '../mobile/MobileMenuSheet'
import { MobileTopbar } from '../mobile/MobileTopbar'
import { QuickCreateSheet } from '../mobile/QuickCreateSheet'
import { Sidebar } from '../sidebar/Sidebar'
import { Topbar } from '../topbar/Topbar'

// Which mobile bottom sheet is open, if any (only one can be open at a time)
type OpenSheet = 'none' | 'create' | 'menu'

export function DashboardLayout() {
  const { admin, logout, hasPermission } = useAuth()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [openSheet, setOpenSheet] = useState<OpenSheet>('none')

  const userName = admin?.name || 'Admin'
  const userRole = admin?.roleName || 'Administrator'

  // Show only the pages and shortcuts this person's role allows
  const allowedSections = filterSections(mainNavigation, hasPermission)
  const allowedFooterItems = filterItems(footerNavigation, hasPermission)
  const allowedQuickActions = filterQuickActions(quickActions, hasPermission)

  // Opening a page by typing its address must be blocked too, not just hidden from the menu
  const pageModuleKey = getPermissionModuleForPath(location.pathname)
  const canOpenCurrentPage = pageModuleKey === null || hasPermission(pageModuleKey, 'view')

  // Build the breadcrumbs from the current URL, e.g. '/rides' -> Elite Rides > Rides
  const pageLabel = getNavItemLabel(location.pathname) || 'Page not found'
  const breadcrumbs = ['Elite Rides', pageLabel]

  // Push the content right by the sidebar's width (desktop only)
  const contentOffset = isSidebarCollapsed ? 'lg:pl-[84px]' : 'lg:pl-[272px]'

  // Always start at the top when moving to a new page (also on back/forward)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  function closeSheet() {
    setOpenSheet('none')
  }

  // Tapping a bottom-bar button again closes its sheet
  function toggleSheet(sheet: OpenSheet) {
    setOpenSheet(openSheet === sheet ? 'none' : sheet)
  }

  function handleSignOut() {
    logout()
    navigate(ROUTES.login)
  }

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop (lg and up): sidebar + topbar */}
      <Sidebar
        sections={allowedSections}
        footerItems={allowedFooterItems}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className={`transition-[padding] duration-300 ease-out ${contentOffset}`}>
        <Topbar
          breadcrumbs={breadcrumbs}
          theme={theme}
          onThemeToggle={toggleTheme}
          hasUnreadNotifications
          userName={userName}
          userRole={userRole}
          onSignOut={handleSignOut}
        />

        {/* Phones and tablets: app-style top bar */}
        <MobileTopbar
          pageTitle={pageLabel}
          hasUnreadNotifications
          userName={userName}
          onAvatarClick={() => setOpenSheet('menu')}
        />

        {/* The large bottom padding on mobile keeps content clear of the bottom nav bar */}
        <main className="mx-auto w-full max-w-[1440px] px-4 pb-[calc(env(safe-area-inset-bottom)+112px)] pt-3 sm:px-6 lg:px-8 lg:py-8">
          {/* <Outlet /> renders the page that matches the current URL (see src/router.tsx).
              The `key` remounts the wrapper on every page change so the fade-in animation replays. */}
          <div key={location.pathname} className="motion-safe:animate-page-in">
            {canOpenCurrentPage ? <Outlet /> : <NoAccessPage />}
          </div>
        </main>
      </div>

      {/* Phones and tablets: bottom tab bar and its sheets */}
      <BottomNavBar
        tabs={mobileTabs}
        onCreateClick={() => toggleSheet('create')}
        onMenuClick={() => toggleSheet('menu')}
        isCreateOpen={openSheet === 'create'}
        isMenuOpen={openSheet === 'menu'}
      />

      <QuickCreateSheet isOpen={openSheet === 'create'} onClose={closeSheet} actions={allowedQuickActions} />

      <MobileMenuSheet
        isOpen={openSheet === 'menu'}
        onClose={closeSheet}
        sections={allowedSections}
        footerItems={allowedFooterItems}
        theme={theme}
        onThemeToggle={toggleTheme}
        userName={userName}
        userRole={userRole}
        onSignOut={handleSignOut}
      />

    </div>
  )
}
