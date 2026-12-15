import { ChevronDown, GripVertical, ImageOff, MapPin, TrainFront, Plus, SquarePen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { ROUTES_PER_PAGE, useStationRoutesPage } from '../../stationRoutes/hooks/useStationRoutes'
import type { StationRoute } from '../../stationRoutes/types/stationRoute'
import type { Vehicle } from '../../vehicles/types/vehicle'
import type { Station } from '../types/station'
import { StationRouteList } from './StationRouteList'
import { StationRoutesPagination } from './StationRoutesPagination'

type StationCardProps = {
  station: Station
  vehicles: Vehicle[]
  canDrag: boolean
  // True while this card is being dragged / while another card is dragged over it
  isDragged: boolean
  isDropTarget: boolean
  // Handlers for dragging the whole station (they come from the list that holds all cards)
  onStationDragStart: (event: React.DragEvent<HTMLElement>, stationId: string) => void
  onStationDragEnd: () => void
  onEdit: (station: Station) => void
  onDelete: (station: Station) => void
  onAddRoute: (station: Station) => void
  onEditRoute: (route: StationRoute) => void
  onDeleteRoute: (route: StationRoute) => void
  // Called with the route ids of the page in their new order, and the page number
  onReorderRoutes: (stationId: string, routeIds: string[], page: number) => void
}

// The station photo (or a placeholder when it has none)
function StationImage({ station }: { station: Station }) {
  if (station.images.length === 0) {
    return (
      <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-line bg-surface-muted text-muted">
        <ImageOff className="size-5" strokeWidth={1.75} />
      </span>
    )
  }

  return (
    <div className="relative size-14 shrink-0">
      <img
        src={station.images[0].url}
        alt={station.name}
        className="size-14 rounded-xl border border-line object-cover"
      />
      {station.images.length > 1 && (
        <span className="absolute -bottom-1 -right-1 rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
          +{station.images.length - 1}
        </span>
      )}
    </div>
  )
}

// One station as a card: its details on top and its routes inside. The routes can be hidden with the arrow.
export function StationCard({
  station,
  vehicles,
  canDrag,
  isDragged,
  isDropTarget,
  onStationDragStart,
  onStationDragEnd,
  onEdit,
  onDelete,
  onAddRoute,
  onEditRoute,
  onDeleteRoute,
  onReorderRoutes,
}: StationCardProps) {
  const [isOpen, setIsOpen] = useState(true)
  // Only one page of routes (ROUTES_PER_PAGE) is loaded from the server at a time
  const [page, setPage] = useState(1)
  const routesQuery = useStationRoutesPage(station.id, page)
  const routes = routesQuery.data?.items ?? []
  const totalRoutes = routesQuery.data?.total ?? 0

  let cardClassName = 'border-line'
  if (isDragged) {
    cardClassName = 'border-line opacity-40'
  } else if (isDropTarget) {
    cardClassName = 'border-accent ring-4 ring-accent/10'
  }

  let routeCountText = `${totalRoutes} routes`
  if (totalRoutes === 1) {
    routeCountText = '1 route'
  }

  // Works out what the routes part of the card should show
  function renderRoutes() {
    if (routesQuery.isPending) {
      return <div className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (routesQuery.isError) {
      return (
        <p className="text-sm text-muted">
          Routes could not be loaded.{' '}
          <button
            type="button"
            onClick={() => routesQuery.refetch()}
            className="font-medium text-accent-ink hover:underline"
          >
            Try again
          </button>
        </p>
      )
    }

    if (totalRoutes === 0) {
      return (
        <button
          type="button"
          onClick={() => onAddRoute(station)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-6 text-sm text-muted transition-colors hover:border-accent hover:text-accent-ink"
        >
          <Plus className="size-4" strokeWidth={2} />
          No routes yet. Add the first route
        </button>
      )
    }

    return (
      <>
        <StationRouteList
          stationId={station.id}
          routes={routes}
          vehicles={vehicles}
          canDrag={canDrag}
          onReorder={(stationId, routeIds) => onReorderRoutes(stationId, routeIds, page)}
          onEdit={onEditRoute}
          onDelete={onDeleteRoute}
        />
        <StationRoutesPagination
          // The server sends the last page when the asked page no longer exists (for example after deleting its last route)
          page={routesQuery.data.page}
          totalPages={routesQuery.data.totalPages}
          total={totalRoutes}
          pageSize={ROUTES_PER_PAGE}
          isLoading={routesQuery.isFetching}
          onPageChange={setPage}
        />
      </>
    )
  }

  return (
    <section
      data-station-card
      className={`overflow-hidden rounded-2xl border bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all ${cardClassName}`}
    >
      <header className="flex items-center gap-3 bg-gradient-to-r from-accent/5 to-transparent p-4">
        <span
          draggable={canDrag}
          onDragStart={(event) => onStationDragStart(event, station.id)}
          onDragEnd={onStationDragEnd}
          title={canDrag ? 'Drag to reorder stations' : 'Clear the filters to reorder'}
          className={`grid size-9 shrink-0 place-items-center rounded-lg ${
            canDrag ? 'cursor-grab text-muted hover:bg-nav-hover active:cursor-grabbing' : 'text-muted/30'
          }`}
        >
          <GripVertical className="size-5" strokeWidth={1.75} />
        </span>

        <StationImage station={station} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-ink">{station.name}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
              <TrainFront className="size-3" strokeWidth={2} />
              {routeCountText}
            </span>
          </div>
          {station.address && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted">
              <MapPin className="size-3.5 shrink-0" strokeWidth={2} />
              <span className="truncate">{station.address}</span>
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onAddRoute(station)}
            aria-label={`Add a route to ${station.name}`}
            title="Add route"
            className="grid size-10 place-items-center rounded-xl bg-accent-strong text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <Plus className="size-5" strokeWidth={2.25} />
          </button>
          <IconButton icon={SquarePen} label={`Edit ${station.name}`} onClick={() => onEdit(station)} />
          <IconButton icon={Trash2} label={`Delete ${station.name}`} onClick={() => onDelete(station)} />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Hide routes' : 'Show routes'}
            aria-expanded={isOpen}
            title={isOpen ? 'Hide routes' : 'Show routes'}
            className="grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-nav-hover hover:text-ink"
          >
            <ChevronDown className={`size-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {isOpen && <div className="border-t border-line bg-surface-muted/40 p-4">{renderRoutes()}</div>}
    </section>
  )
}
