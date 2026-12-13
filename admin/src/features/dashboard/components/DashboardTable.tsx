import {
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { ReactNode } from 'react'

export type DashboardTableColumn<Row extends RowData> = {
  key: string
  header: string
  // The value this column is sorted by. Leave it out for columns that shouldn't be sorted.
  getValue?: (row: Row) => string | number
  // What the cell shows
  render: (row: Row) => ReactNode
  // 'right' for money and counts, so the digits line up
  align?: 'left' | 'right'
  // Extra classes for this column's header and cells, e.g. "hidden md:table-cell"
  className?: string
}

type SortState = {
  columnKey: string
  direction: 'asc' | 'desc'
}

type DashboardTableProps<Row extends RowData> = {
  rows: Row[]
  columns: DashboardTableColumn<Row>[]
  // A unique, stable key for each row
  getRowKey: (row: Row) => string
  // How the table is sorted when it first shows
  initialSort?: SortState
  // Read out by screen readers, e.g. "Vehicle performance"
  label: string
  className?: string
}

// The TanStack Table features this table uses: sorting only (dashboard tables are short)
const tableFeatureList = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
})

// Turns one of our simple column descriptions into a TanStack Table column
function createTableColumn<Row extends RowData>(column: DashboardTableColumn<Row>): ColumnDef<typeof tableFeatureList, Row, unknown> {
  if (!column.getValue) {
    return {
      id: column.key,
      header: column.header,
      enableSorting: false,
      cell: (info) => column.render(info.row.original),
    }
  }

  return {
    id: column.key,
    header: column.header,
    accessorFn: column.getValue,
    cell: (info) => column.render(info.row.original),
  }
}

// A compact table for dashboard cards: no search or pages, just sortable columns.
// Built with TanStack Table, like the bigger DataTable on the list pages.
export function DashboardTable<Row extends RowData>({
  rows,
  columns,
  getRowKey,
  initialSort,
  label,
  className = '',
}: DashboardTableProps<Row>) {
  const table = useTable({
    features: tableFeatureList,
    columns: columns.map(createTableColumn),
    data: rows,
    getRowId: getRowKey,
    enableSortingRemoval: false,
    enableMultiSort: false,
    initialState: {
      sorting: initialSort ? [{ id: initialSort.columnKey, desc: initialSort.direction === 'desc' }] : [],
    },
  })

  // Finds the column description (for its alignment and classes) by its key
  function getColumn(columnKey: string): DashboardTableColumn<Row> | undefined {
    return columns.find((column) => column.key === columnKey)
  }

  // Classes shared by a column's header and its cells
  function getCellClassName(columnKey: string): string {
    const column = getColumn(columnKey)
    // The first and last columns get the card's own padding (see the wrapper below)
    let className = 'px-3 first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5'
    if (column?.align === 'right') {
      className = className + ' text-right'
    }
    if (column?.className) {
      className = className + ' ' + column.className
    }
    return className
  }

  return (
    // The negative margins (same size as the card's padding) stretch the table to the card's
    // edges, so a row's hover colour fills the whole width. Scrolls sideways on small screens.
    <div className={`-mx-4 overflow-x-auto sm:-mx-5 ${className}`}>
      <table className="w-full text-left text-sm" aria-label={label}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sortDirection = header.column.getIsSorted()
                let SortIcon = ArrowUpDown
                let ariaSort: 'ascending' | 'descending' | undefined = undefined
                if (sortDirection === 'asc') {
                  SortIcon = ArrowUp
                  ariaSort = 'ascending'
                } else if (sortDirection === 'desc') {
                  SortIcon = ArrowDown
                  ariaSort = 'descending'
                }

                const isRightAligned = getColumn(header.column.id)?.align === 'right'

                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={ariaSort}
                    // `sticky` keeps the header in view when the table scrolls inside a short box.
                    // The inset shadow draws the line under the header (a border would scroll away).
                    className={`sticky top-0 z-10 whitespace-nowrap bg-surface pb-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted shadow-[inset_0_-1px_0_var(--line)] ${getCellClassName(header.column.id)}`}
                  >
                    {header.column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={`group inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-ink ${isRightAligned ? 'flex-row-reverse' : ''}`}
                      >
                        <table.FlexRender header={header} />
                        <SortIcon
                          className={`size-3 ${sortDirection ? 'text-accent' : 'text-muted/40 group-hover:text-muted'}`}
                          strokeWidth={2.25}
                        />
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-line">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-surface-muted">
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className={`py-2.5 align-middle text-ink ${getCellClassName(cell.column.id)}`}>
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
