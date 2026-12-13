import { ExternalLink } from 'lucide-react'
import { getPageLabel, getWebsitePageUrl } from '../utils/analyticsFormat'

type PageNameCellProps = {
  path: string
  title: string
}

// A page's readable name, with its URL path underneath that opens the page on the website
export function PageNameCell({ path, title }: PageNameCellProps) {
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-medium text-ink" title={getPageLabel(path, title)}>
        {getPageLabel(path, title)}
      </p>
      <a
        href={getWebsitePageUrl(path)}
        target="_blank"
        rel="noreferrer"
        className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-muted transition-colors hover:text-accent-ink"
        title="Open this page on the website"
      >
        <span className="truncate">{path}</span>
        <ExternalLink className="size-3 shrink-0" strokeWidth={2} />
      </a>
    </div>
  )
}
