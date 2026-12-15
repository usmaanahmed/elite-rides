import { useState } from 'react'
import type { AirportRoute } from '../../airportRoutes/types/airportRoute'
import type { Vehicle } from '../../vehicles/types/vehicle'
import type { Airport } from '../types/airport'
import { AirportCard } from './AirportCard'

type AirportsTableProps = {
  airports: Airport[]
  // The routes of every airport (each card picks its own)
  routes: AirportRoute[]
  vehicles: Vehicle[]
  // Dragging only works when the whole list is shown (not when a filter hides some airports)
  canDrag: boolean
  onEdit: (airport: Airport) => void
  onDelete: (airport: Airport) => void
  // Called after an airport is dropped, with the airport ids in the new order
  onReorder: (airportIds: string[]) => void
  onAddRoute: (airport: Airport) => void
  onEditRoute: (route: AirportRoute) => void
  onDeleteRoute: (route: AirportRoute) => void
  onReorderRoutes: (airportId: string, routeIds: string[]) => void
}

// All airports as cards, in the order the admin chose. Drag a card by its handle to change the order.
// The website shows the airports (and their routes) in this same order.
export function AirportsTable({
  airports,
  routes,
  vehicles,
  canDrag,
  onEdit,
  onDelete,
  onReorder,
  onAddRoute,
  onEditRoute,
  onDeleteRoute,
  onReorderRoutes,
}: AirportsTableProps) {
  // The id of the airport being dragged right now ('' = no airport is being dragged)
  const [draggedId, setDraggedId] = useState('')
  // The id of the airport the dragged airport is hovering over
  const [hoverId, setHoverId] = useState('')

  function handleDragStart(event: React.DragEvent<HTMLElement>, airportId: string) {
    // Firefox needs some data set, otherwise the drag does not start
    event.dataTransfer.setData('text/plain', airportId)
    event.dataTransfer.effectAllowed = 'move'
    // Show the whole card as the drag picture (not just the small handle)
    const card = event.currentTarget.closest('[data-airport-card]')
    if (card) {
      event.dataTransfer.setDragImage(card, 20, 20)
    }
    setDraggedId(airportId)
  }

  function handleDragEnd() {
    setDraggedId('')
    setHoverId('')
  }

  // Moves the dragged airport to the place of the card it was dropped on
  function handleDrop(targetId: string) {
    if (draggedId === '' || draggedId === targetId) {
      handleDragEnd()
      return
    }

    const newIds: string[] = []
    for (const airport of airports) {
      if (airport.id !== draggedId) {
        newIds.push(airport.id)
      }
    }
    const targetIndex = newIds.indexOf(targetId)
    const draggedIndex = airports.findIndex((airport) => airport.id === draggedId)
    const targetOriginalIndex = airports.findIndex((airport) => airport.id === targetId)
    // Dragging down: the dragged airport goes after the target. Dragging up: before it.
    if (draggedIndex < targetOriginalIndex) {
      newIds.splice(targetIndex + 1, 0, draggedId)
    } else {
      newIds.splice(targetIndex, 0, draggedId)
    }

    handleDragEnd()
    onReorder(newIds)
  }

  function getRoutesOfAirport(airportId: string): AirportRoute[] {
    return routes.filter((route) => route.airportId === airportId)
  }

  if (airports.length === 0) {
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
          ? 'Drag airports or routes by their handle to change the order. The website shows the same order.'
          : 'Clear the filters above to drag and change the order.'}
      </p>

      {airports.map((airport) => (
        <div
          key={airport.id}
          onDragOver={(event) => {
            // Only react when an airport is dragged (a route being dragged is handled by its own list)
            if (draggedId === '') return
            // Without this the browser does not allow dropping here
            event.preventDefault()
            setHoverId(airport.id)
          }}
          onDrop={(event) => {
            if (draggedId === '') return
            event.preventDefault()
            handleDrop(airport.id)
          }}
        >
          <AirportCard
            airport={airport}
            routes={getRoutesOfAirport(airport.id)}
            vehicles={vehicles}
            canDrag={canDrag}
            isDragged={airport.id === draggedId}
            isDropTarget={airport.id === hoverId && draggedId !== '' && draggedId !== airport.id}
            onAirportDragStart={handleDragStart}
            onAirportDragEnd={handleDragEnd}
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
