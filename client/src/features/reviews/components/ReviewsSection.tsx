import { useEffect } from 'react'

// The script of the Blootrue reviews widget. It finds the widget div on the page and fills it with the reviews.
const REVIEWS_SCRIPT_ID = 'blootrue-widget-script'
const REVIEWS_SCRIPT_URL ='https://api.blootrue.com/api/widgets/platform.js'

// "Reviews" section on the home page: shows our customer reviews using the Blootrue widget.
// React pages do not run script tags written in JSX, so the script is added here when the section appears.
// The script is added only once and never removed: it runs only one time per page load,
// and after that it watches the page and fills any widget div that appears (also after moving between pages).
export function ReviewsSection() {
  useEffect(() => {
    const oldScript = document.getElementById(REVIEWS_SCRIPT_ID)
    if (oldScript) {
      return
    }

    const script = document.createElement('script')
    script.id = REVIEWS_SCRIPT_ID
    script.src = REVIEWS_SCRIPT_URL
    script.async = true
    document.body.appendChild(script)
  }, [])

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
            <span className="h-px w-8 bg-accent" />
            Reviews
            <span className="h-px w-8 bg-accent" />
          </p>
          <h2
            id="reviews-heading"
            className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
          >
            What our customers say.
          </h2>
        </div>

        {/* The widget fills this box. The class name must stay exactly as Blootrue gave it. */}
        <div className="mt-14 min-h-[200px]">
          <div className="blootrue-widget-dpMlBfO3enuF" />
        </div>
      </div>
    </section>
  )
}
