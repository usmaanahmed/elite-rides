import { useEffect } from 'react'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import type { NavLink } from '../../../shared/types/navigation'
import { usePublicAirports } from '../../airports/hooks/usePublicAirports'
import { buildAirportLink } from '../../airports/utils/buildAirportLink'
import { buildAirportRouteLink } from '../../airports/utils/buildAirportRouteLink'
import { usePublicBlogs } from '../../blogs/hooks/usePublicBlogs'
import type { PublicBlog } from '../../blogs/types/blog'
import { buildBlogLink } from '../../blogs/utils/buildBlogLink'
import { usePublicCities } from '../../cities/hooks/usePublicCities'
import { buildAllCitiesLink } from '../../cities/utils/buildCityLink'
import { buildCityRouteLink } from '../../cities/utils/buildCityRouteLink'
import { usePublicEvents } from '../../events/hooks/usePublicEvents'
import type { PublicEvent } from '../../events/types/event'
import { buildEventLink } from '../../events/utils/buildEventLink'
import { usePublicPorts } from '../../ports/hooks/usePublicPorts'
import { buildPortLink } from '../../ports/utils/buildPortLink'
import { buildPortRouteLink } from '../../ports/utils/buildPortRouteLink'
import { usePublicStations } from '../../stations/hooks/usePublicStations'
import { buildStationLink } from '../../stations/utils/buildStationLink'
import { buildStationRouteLink } from '../../stations/utils/buildStationRouteLink'
import { usePublicTours } from '../../tours/hooks/usePublicTours'
import type { PublicTour } from '../../tours/types/tour'
import { buildTourLink } from '../../tours/utils/buildTourLink'
import { SitemapGroupList } from '../components/SitemapGroupList'
import { SitemapLinkList } from '../components/SitemapLinkList'
import { SitemapSection } from '../components/SitemapSection'
import { SITEMAP_MAIN_PAGES } from '../constants/sitemapPages'
import { buildSitemapGroups } from '../utils/buildSitemapGroups'

// Links of all tours
function buildTourLinks(tours: PublicTour[]): NavLink[] {
  return tours.map((tour) => ({ label: tour.title, href: buildTourLink(tour.id) }))
}

// Links of all events
function buildEventLinks(events: PublicEvent[]): NavLink[] {
  return events.map((event) => ({ label: event.name, href: buildEventLink(event.id) }))
}

// Links of all published blogs
function buildBlogLinks(blogs: PublicBlog[]): NavLink[] {
  return blogs.map((blog) => ({ label: blog.title, href: buildBlogLink(blog.slug) }))
}

// The sitemap page (/sitemap): a link to every page of the website, so visitors
// (and search engines) can find each airport, station, port, city route, tour, event and blog
export function SitemapPage() {
  const airportsQuery = usePublicAirports()
  const stationsQuery = usePublicStations()
  const portsQuery = usePublicPorts()
  const citiesQuery = usePublicCities()
  const toursQuery = usePublicTours()
  const eventsQuery = usePublicEvents()
  const blogsQuery = usePublicBlogs()

  // Start at the top of the page, and set the browser tab title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `Sitemap | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  const airportGroups = buildSitemapGroups(airportsQuery.data || [], buildAirportLink, buildAirportRouteLink)
  const stationGroups = buildSitemapGroups(stationsQuery.data || [], buildStationLink, buildStationRouteLink)
  const portGroups = buildSitemapGroups(portsQuery.data || [], buildPortLink, buildPortRouteLink)
  const cityGroups = buildSitemapGroups(citiesQuery.data || [], buildAllCitiesLink, buildCityRouteLink)
  const tourLinks = buildTourLinks(toursQuery.data || [])
  const eventLinks = buildEventLinks(eventsQuery.data || [])
  const blogLinks = buildBlogLinks(blogsQuery.data || [])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-[680px] rounded-full bg-accent/12 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-[700px]" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pb-32">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          All pages
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl">
          Sitemap
        </h1>

        <div className="mt-12 space-y-6 lg:mt-16">
          <SitemapSection title="Main pages" isPending={false} isEmpty={false}>
            <div className="sm:columns-2 lg:columns-3">
              <SitemapLinkList links={SITEMAP_MAIN_PAGES} />
            </div>
          </SitemapSection>

          <SitemapSection title="Airport transfers" isPending={airportsQuery.isPending} isEmpty={airportGroups.length === 0}>
            <SitemapGroupList groups={airportGroups} />
          </SitemapSection>

          <SitemapSection title="Station transfers" isPending={stationsQuery.isPending} isEmpty={stationGroups.length === 0}>
            <SitemapGroupList groups={stationGroups} />
          </SitemapSection>

          <SitemapSection title="Port transfers" isPending={portsQuery.isPending} isEmpty={portGroups.length === 0}>
            <SitemapGroupList groups={portGroups} />
          </SitemapSection>

          <SitemapSection title="City to city transfers" isPending={citiesQuery.isPending} isEmpty={cityGroups.length === 0}>
            <SitemapGroupList groups={cityGroups} />
          </SitemapSection>

          <SitemapSection title="Tours" isPending={toursQuery.isPending} isEmpty={tourLinks.length === 0}>
            <SitemapLinkList links={tourLinks} />
          </SitemapSection>

          <SitemapSection title="Events" isPending={eventsQuery.isPending} isEmpty={eventLinks.length === 0}>
            <SitemapLinkList links={eventLinks} />
          </SitemapSection>

          <SitemapSection title="Blogs" isPending={blogsQuery.isPending} isEmpty={blogLinks.length === 0}>
            <SitemapLinkList links={blogLinks} />
          </SitemapSection>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
