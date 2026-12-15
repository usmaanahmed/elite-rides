import { useEffect } from 'react'

// Shows the TripAdvisor and Trustpilot review widgets (by Blootrue) below the Google reviews.
// Both widgets use the same script, so it is added to the page only once.
// React does not run <script> tags written in JSX, so the script is added here with useEffect.
export function ExternalReviews() {
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://api.blootrue.com/api/widgets/platform.js'
    script.async = true
    document.body.appendChild(script)

    // Remove the script when leaving the page, so it is loaded fresh when we come back
    return () => {
      document.body.removeChild(script)
    }
  }, [])

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-24 sm:px-6 lg:px-8">
      <section aria-label="TripAdvisor reviews">
        <div className="blootrue-widget-SAABelQXyUOS"></div>
      </section>

      <section aria-label="Trustpilot reviews">
        <div className="blootrue-widget-E1DO6Tt2BiBx"></div>
      </section>
    </div>
  )
}
