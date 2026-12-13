import { Link } from 'react-router'
import type { NavLink } from '../../../shared/types/navigation'

type SitemapLinkListProps = {
  links: NavLink[]
}

// A simple list of page links on the sitemap page
export function SitemapLinkList({ links }: SitemapLinkListProps) {
  return (
    <ul className="space-y-2.5">
      {links.map((link) => (
        <li key={link.href}>
          <Link to={link.href} className="text-sm text-white/65 transition-colors hover:text-accent-bright">
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
