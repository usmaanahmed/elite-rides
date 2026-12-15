import { useState } from 'react'
import type { PortRoute } from '../../portRoutes/types/portRoute'
import type { Vehicle } from '../../vehicles/types/vehicle'
import type { Port } from '../types/port'
import { PortCard } from './PortCard'

type PortsTableProps = {
  ports: Port[]
  vehicles: Vehicle[]
  // Dragging only works when the whole list is shown (not when a filter hides some ports)
  canDrag: boolean
  onEdit: (port: Port) => void
  onDelete: (port: Port) => void
  // Called after a port is dropped, with the port ids in the new order
  onReorder: (portIds: string[]) => void
  onAddRoute: (port: Port) => void
  onEditRoute: (route: PortRoute) => void
  onDeleteRoute: (route: PortRoute) => void
  onReorderRoutes: (portId: string, routeIds: string[], page: number) => void
}

// All ports as cards, in the order the admin chose. Drag a card by its handle to change the order.
// The website shows the ports (and their routes) in this same order.
export function PortsTable({
  ports,
  vehicles,
  canDrag,
  onEdit,
  onDelete,
  onReorder,
  onAddRoute,
  onEditRoute,
  onDeleteRoute,
  onReorderRoutes,
}: PortsTableProps) {
  // The id of the port being dragged right now ('' = no port is being dragged)
  const [draggedId, setDraggedId] = useState('')
  // The id of the port the dragged port is hovering over
  const [hoverId, setHoverId] = useState('')

  function handleDragStart(event: React.DragEvent<HTMLElement>, portId: string) {
    // Firefox needs some data set, otherwise the drag does not start
    event.dataTransfer.setData('text/plain', portId)
    event.dataTransfer.effectAllowed = 'move'
    // Show the whole card as the drag picture (not just the small handle)
    const card = event.currentTarget.closest('[data-port-card]')
    if (card) {
      event.dataTransfer.setDragImage(card, 20, 20)
    }
    setDraggedId(portId)
  }

  function handleDragEnd() {
    setDraggedId('')
    setHoverId('')
  }

  // Moves the dragged port to the place of the card it was dropped on
  function handleDrop(targetId: string) {
    if (draggedId === '' || draggedId === targetId) {
      handleDragEnd()
      return
    }

    const newIds: string[] = []
    for (const port of ports) {
      if (port.id !== draggedId) {
        newIds.push(port.id)
      }
    }
    const targetIndex = newIds.indexOf(targetId)
    const draggedIndex = ports.findIndex((port) => port.id === draggedId)
    const targetOriginalIndex = ports.findIndex((port) => port.id === targetId)
    // Dragging down: the dragged port goes after the target. Dragging up: before it.
    if (draggedIndex < targetOriginalIndex) {
      newIds.splice(targetIndex + 1, 0, draggedId)
    } else {
      newIds.splice(targetIndex, 0, draggedId)
    }

    handleDragEnd()
    onReorder(newIds)
  }

  if (ports.length === 0) {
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
          ? 'Drag ports or routes by their handle to change the order. The website shows the same order.'
          : 'Clear the filters above to drag and change the order.'}
      </p>

      {ports.map((port) => (
        <div
          key={port.id}
          onDragOver={(event) => {
            // Only react when a port is dragged (a route being dragged is handled by its own list)
            if (draggedId === '') return
            // Without this the browser does not allow dropping here
            event.preventDefault()
            setHoverId(port.id)
          }}
          onDrop={(event) => {
            if (draggedId === '') return
            event.preventDefault()
            handleDrop(port.id)
          }}
        >
          <PortCard
            port={port}
            vehicles={vehicles}
            canDrag={canDrag}
            isDragged={port.id === draggedId}
            isDropTarget={port.id === hoverId && draggedId !== '' && draggedId !== port.id}
            onPortDragStart={handleDragStart}
            onPortDragEnd={handleDragEnd}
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
