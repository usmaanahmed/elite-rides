import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'

// Wraps every page of the website. Whenever the page (URL path) changes,
// it scrolls the window back to the top so a new page never opens halfway down.
export function RootLayout() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return <Outlet />
}
