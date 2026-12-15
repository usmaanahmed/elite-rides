import { ChevronLeft, ChevronRight } from 'lucide-react'

type AirportRoutesPaginationProps = {
  page: number
  totalPages: number
  total: number
  pageSize: number
  // True while the next page is loading
  isLoading: boolean
  onPageChange: (page: number) => void
}

// Previous / page numbers / Next under the routes of one airport (only shown when there is more than one page)
export function AirportRoutesPagination({
  page,
  totalPages,
  total,
  pageSize,
  isLoading,
  onPageChange,
}: AirportRoutesPaginationProps) {
  if (totalPages <= 1) return null

  const firstNumber = (page - 1) * pageSize + 1
  const lastNumber = Math.min(page * pageSize, total)

  const pageNumbers: number[] = []
  for (let number = 1; number <= totalPages; number++) {
    pageNumbers.push(number)
  }

  const arrowClassName =
    'grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-nav-hover hover:text-ink disabled:pointer-events-none disabled:opacity-40'

  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Showing <span className="font-medium text-ink">{firstNumber}</span> to{' '}
        <span className="font-medium text-ink">{lastNumber}</span> of{' '}
        <span className="font-medium text-ink">{total}</span> routes
      </p>

      <nav aria-label="Routes pagination" className={`flex items-center gap-1 ${isLoading ? 'opacity-60' : ''}`}>
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1 || isLoading}
          aria-label="Previous page"
          className={arrowClassName}
        >
          <ChevronLeft className="size-4" strokeWidth={2} />
        </button>
        {pageNumbers.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onPageChange(number)}
            disabled={isLoading}
            aria-current={number === page ? 'page' : undefined}
            className={`grid size-8 place-items-center rounded-lg text-sm font-medium tabular-nums transition-colors ${
              number === page ? 'bg-accent-strong text-white' : 'text-muted hover:bg-nav-hover hover:text-ink'
            }`}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages || isLoading}
          aria-label="Next page"
          className={arrowClassName}
        >
          <ChevronRight className="size-4" strokeWidth={2} />
        </button>
      </nav>
    </div>
  )
}
