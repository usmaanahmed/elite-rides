import { ExternalLink, ImageOff, SquarePen, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { City } from '../../cities/types/city'
import type { CityRoute } from '../types/cityRoute'

type CityRoutesTableProps = {
  routes: CityRoute[]
  // Used to show the city name of every route
  cities: City[]
  onEdit: (route: CityRoute) => void
  onDelete: (route: CityRoute) => void
}

// A link that opens the address in Google Maps (no API key needed)
function getGoogleMapsLink(address: string): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address)
}

// Finds the name of the city a route belongs to
function getCityName(cities: City[], cityId: string): string {
  const city = cities.find((item) => item.id === cityId)
  if (city) {
    return city.name
  }
  return '—'
}

// All routes as a searchable, sortable table
export function CityRoutesTable({ routes, cities, onEdit, onDelete }: CityRoutesTableProps) {
  const columns: DataTableColumn<CityRoute>[] = [
    {
      key: 'image',
      header: 'Image',
      render: (row) => {
        if (row.images.length === 0) {
          return (
            <span className="grid h-12 w-16 place-items-center rounded-lg border border-line bg-surface-muted text-muted">
              <ImageOff className="size-4" strokeWidth={1.75} />
            </span>
          )
        }
        return (
          <div className="relative w-16">
            <img src={row.images[0].url} alt={row.name} className="h-12 w-16 rounded-lg border border-line object-cover" />
            {row.images.length > 1 && (
              <span className="absolute -bottom-1 -right-1 rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
                +{row.images.length - 1}
              </span>
            )}
          </div>
        )
      },
      className: 'w-24',
    },
    {
      key: 'city',
      header: 'City',
      getValue: (row) => getCityName(cities, row.cityId),
      render: (row) => <span className="font-semibold text-ink">{getCityName(cities, row.cityId)}</span>,
    },
    {
      key: 'name',
      header: 'Route name',
      getValue: (row) => row.name,
      render: (row) => <span className="font-semibold text-ink">{row.name}</span>,
    },
    {
      key: 'address',
      header: 'Drop-off location',
      getValue: (row) => row.address,
      render: (row) => (
        <a
          href={getGoogleMapsLink(row.address)}
          target="_blank"
          rel="noreferrer"
          title="Open in Google Maps"
          className="inline-flex max-w-xs items-start gap-1.5 text-accent-ink hover:underline"
        >
          <span>{row.address}</span>
          <ExternalLink className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
        </a>
      ),
    },
    {
      key: 'prices',
      header: 'Vehicles priced',
      getValue: (row) => row.prices.length,
      render: (row) => <span className="text-muted">{row.prices.length} priced</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className="flex items-center gap-1">
          <IconButton icon={SquarePen} label={`Edit ${row.name}`} onClick={() => onEdit(row)} />
          <IconButton icon={Trash2} label={`Delete ${row.name}`} onClick={() => onDelete(row)} />
        </div>
      ),
      className: 'w-24',
    },
  ]

  return (
    <DataTable
      rows={routes}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'city', direction: 'asc' }}
      searchPlaceholder="Search routes…"
    />
  )
}
