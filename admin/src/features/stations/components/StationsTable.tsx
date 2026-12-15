import { useState } from 'react'
import type { StationRoute } from '../../stationRoutes/types/stationRoute'
import type { Vehicle } from '../../vehicles/types/vehicle'
import type { Station } from '../types/station'
import { StationCard } from './StationCard'

type StationsTableProps = {
  stations: Station[]
  vehicles: Vehicle[]
  // Dragging only works when the whole list is shown (not when a filter hides some stations)
  canDrag: boolean
  onEdit: (station: Station) => void
  onDelete: (station: Station) => void
  // Called after a station is dropped, with the station ids in the new order
  onReorder: (stationIds: string[]) => void
  onAddRoute: (station: Station) => void
  onEditRoute: (route: StationRoute) => void
  onDeleteRoute: (route: StationRoute) => void
  onReorderRoutes: (stationId: string, routeIds: string[], page: number) => void
}

// All stations as cards, in the order the admin chose. Drag a card by its handle to change the order.
// The website shows the stations (and their routes) in this same order.
export function StationsTable({
  stations,
  vehicles,
  canDrag,
  onEdit,
  onDelete,
  onReorder,
  onAddRoute,
  onEditRoute,
  onDeleteRoute,
  onReorderRoutes,
}: StationsTableProps) {
  // The id of the station being dragged right now ('' = no station is being dragged)
  const [draggedId, setDraggedId] = useState('')
  // The id of the station the dragged station is hovering over
  const [hoverId, setHoverId] = useState('')

  function handleDragStart(event: React.DragEvent<HTMLElement>, stationId: string) {
    // Firefox needs some data set, otherwise the drag does not start
    event.dataTransfer.setData('text/plain', stationId)
    event.dataTransfer.effectAllowed = 'move'
    // Show the whole card as the drag picture (not just the small handle)
    const card = event.currentTarget.closest('[data-station-card]')
    if (card) {
      event.dataTransfer.setDragImage(card, 20, 20)
    }
    setDraggedId(stationId)
  }

  function handleDragEnd() {
    setDraggedId('')
    setHoverId('')
  }

  // Moves the dragged station to the place of the card it was dropped on
  function handleDrop(targetId: string) {
    if (draggedId === '' || draggedId === targetId) {
      handleDragEnd()
      return
    }

    const newIds: string[] = []
    for (const station of stations) {
      if (station.id !== draggedId) {
        newIds.push(station.id)
      }
    }
    const targetIndex = newIds.indexOf(targetId)
    const draggedIndex = stations.findIndex((station) => station.id === draggedId)
    const targetOriginalIndex = stations.findIndex((station) => station.id === targetId)
    // Dragging down: the dragged station goes after the target. Dragging up: before it.
    if (draggedIndex < targetOriginalIndex) {
      newIds.splice(targetIndex + 1, 0, draggedId)
    } else {
      newIds.splice(targetIndex, 0, draggedId)
    }

    handleDragEnd()
    onReorder(newIds)
  }

  if (stations.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface px-5 py-12 text-center text-muted">
        No matching records found
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        {canDrag
          ? 'Drag stations or routes by their handle to change the order. The website shows the same order.'
          : 'Clear the filters above to drag and change the order.'}
      </p>

      {stations.map((station) => (
        <div
          key={station.id}
          onDragOver={(event) => {
            // Only react when a station is dragged (a route being dragged is handled by its own list)
            if (draggedId === '') return
            // Without this the browser does not allow dropping here
            event.preventDefault()
            setHoverId(station.id)
          }}
          onDrop={(event) => {
            if (draggedId === '') return
            event.preventDefault()
            handleDrop(station.id)
          }}
        >
          <StationCard
            station={station}
            vehicles={vehicles}
            canDrag={canDrag}
            isDragged={station.id === draggedId}
            isDropTarget={station.id === hoverId && draggedId !== '' && draggedId !== station.id}
            onStationDragStart={handleDragStart}
            onStationDragEnd={handleDragEnd}
            onEdit={onEdit}
            onDelete={onDelete}
            onAddRoute={onAddRoute}
            onEditRoute={onEditRoute}
            onDeleteRoute={onDeleteRoute}
            onReorderRoutes={onReorderRoutes}
          />
        </div>
      ))}
    </div>
  )
}
