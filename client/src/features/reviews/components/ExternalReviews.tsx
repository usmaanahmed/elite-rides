import { useEffect } from 'react'

// Widget IDs come from the .env file (see .env.example). A widget with an empty ID is not shown.
const TRIPADVISOR_WIDGET_ID: string = (import.meta.env.VITE_TRIPADVISOR_WIDGET_ID || '').trim()
const TRUSTPILOT_WIDGET_ID: string = (import.meta.env.VITE_TRUSTPILOT_WIDGET_ID || '').trim()

// Shows the TripAdvisor and Trustpilot review widgets (by Blootrue) below the Google reviews.
// Both widgets use the same script, so it is added to the page only once.
// React does not run <script> tags written in JSX, so the script is added here with useEffect.
export function ExternalReviews() {
  const hasAnyWidget = TRIPADVISOR_WIDGET_ID !== '' || TRUSTPILOT_WIDGET_ID !== ''

  useEffect(() => {
    if (!hasAnyWidget) {
      return
    }

    const script = document.createElement('script')
    script.src = 'https://api.blootrue.com/api/widgets/platform.js'
    script.async = true
    document.body.appendChild(script)

    // Remove the script when leaving the page, so it is loaded fresh when we come back
    return () => {
      document.body.removeChild(script)
    }
  }, [hasAnyWidget])

  if (!hasAnyWidget) {
    return null
  }

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-24 sm:px-6 lg:px-8">
      {TRIPADVISOR_WIDGET_ID !== '' && (
        <section aria-label="TripAdvisor reviews">
          <div className={'blootrue-widget-' + TRIPADVISOR_WIDGET_ID}></div>
        </section>
      )}

      {TRUSTPILOT_WIDGET_ID !== '' && (
        <section aria-label="Trustpilot reviews">
          <div className={'blootrue-widget-' + TRUSTPILOT_WIDGET_ID}></div>
        </section>
      )}
    </div>
  )
}
