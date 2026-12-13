import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useVisitorTracking } from '../../../features/analytics/hooks/useVisitorTracking'
import { WhatsAppButton } from './WhatsAppButton'

// Wraps every page of the website. Whenever the page (URL path) changes,
// it scrolls the window back to the top so a new page never opens halfway down.
// It also tells the server which page the visitor is on (admin "Website Traffic" page).
export function RootLayout() {
  const location = useLocation()
  useVisitorTracking()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <Outlet />
      <WhatsAppButton />
    </>
  )
}
