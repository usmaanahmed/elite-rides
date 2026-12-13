import { Link } from 'react-router'
import type { SitemapGroup } from '../types/sitemap'
import { SitemapLinkList } from './SitemapLinkList'

type SitemapGroupListProps = {
  groups: SitemapGroup[]
}

// Places (airports, stations, ports, cities) on the sitemap page: the place's name as a link,
// with the links of all its routes under it
export function SitemapGroupList({ groups }: SitemapGroupListProps) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((group) => (
        <div key={group.href}>
          <Link
            to={group.href}
            className="text-base font-semibold text-white transition-colors hover:text-accent-bright"
          >
            {group.label}
          </Link>
          {group.links.length > 0 && (
            <div className="mt-3 border-l border-white/10 pl-4">
              <SitemapLinkList links={group.links} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
