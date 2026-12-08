import { GripVertical, ImageOff, SquarePen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import type { Airport } from '../types/airport'

type AirportsTableProps = {
  airports: Airport[]
  // Dragging only works when the whole list is shown (not when a filter hides some airports)
  canDrag: boolean
  onEdit: (airport: Airport) => void
  onDelete: (airport: Airport) => void
  // Called after a row is dropped, with the airport ids in the new order
  onReorder: (airportIds: string[]) => void
}

// All airports in the order the admin chose. Drag a row by its handle to change the order.
// The website shows the airports in this same order.
export function AirportsTable({ airports, canDrag, onEdit, onDelete, onReorder }: AirportsTableProps) {
  // The id of the row being dragged right now ('' = nothing is being dragged)
  const [draggedId, setDraggedId] = useState('')
  // The id of the row the dragged row is hovering over
  const [hoverId, setHoverId] = useState('')

  function handleDragStart(airportId: string) {
    setDraggedId(airportId)
  }

  function handleDragEnd() {
    setDraggedId('')
    setHoverId('')
  }

  // Moves the dragged airport to the place of the row it was dropped on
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
    // Dragging down: the dragged row goes after the target. Dragging up: before it.
    if (draggedIndex < targetOriginalIndex) {
      newIds.splice(targetIndex + 1, 0, draggedId)
    } else {
      newIds.splice(targetIndex, 0, draggedId)
    }

    handleDragEnd()
    onReorder(newIds)
  }

  function renderImage(airport: Airport) {
    if (airport.images.length === 0) {
      return (
        <span className="grid h-12 w-16 place-items-center rounded-lg border border-line bg-surface-muted text-muted">
          <ImageOff className="size-4" strokeWidth={1.75} />
        </span>
      )
    }
    return (
      <div className="relative w-16">
        <img src={airport.images[0].url} alt={airport.name} className="h-12 w-16 rounded-lg border border-line object-cover" />
        {airport.images.length > 1 && (
          <span className="absolute -bottom-1 -right-1 rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
            +{airport.images.length - 1}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <p className="p-4 text-sm text-muted sm:px-5">
        {canDrag
          ? 'Drag a row by its handle to change the order. The website shows the airports in this order.'
          : 'Clear the filters above to drag and change the order.'}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-y border-line bg-surface-muted">
            <tr>
              <th scope="col" className="w-12 py-3 pl-5 text-xs font-semibold uppercase tracking-wide text-muted">
                <span className="sr-only">Move</span>
              </th>
              <th scope="col" className="w-24 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Image
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Airport name
              </th>
              <th scope="col" className="w-24 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted last:pr-5">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {airports.map((airport) => {
              let rowClasses = 'transition-colors hover:bg-surface-muted'
              if (airport.id === draggedId) {
                rowClasses = 'opacity-40'
              } else if (airport.id === hoverId && draggedId !== '') {
                rowClasses = 'bg-accent/10'
              }

              return (
                <tr
                  key={airport.id}
                  draggable={canDrag}
                  onDragStart={() => handleDragStart(airport.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(event) => {
                    // Without this the browser does not allow dropping here
                    event.preventDefault()
                    setHoverId(airport.id)
                  }}
                  onDrop={(event) => {
                    event.preventDefault()
                    handleDrop(airport.id)
                  }}
                  className={rowClasses}
                >
                  <td className="py-3 pl-5 align-middle">
                    <GripVertical
                      aria-hidden="true"
                      className={canDrag ? 'size-5 cursor-grab text-muted' : 'size-5 text-muted/30'}
                    />
                  </td>
                  <td className="px-4 py-3 align-middle">{renderImage(airport)}</td>
                  <td className="px-4 py-3 align-middle font-semibold text-ink">{airport.name}</td>
                  <td className="px-4 py-3 align-middle last:pr-5">
                    <div className="flex items-center gap-1">
                      <IconButton icon={SquarePen} label={`Edit ${airport.name}`} onClick={() => onEdit(airport)} />
                      <IconButton icon={Trash2} label={`Delete ${airport.name}`} onClick={() => onDelete(airport)} />
                    </div>
                  </td>
                </tr>
              )
            })}
            {airports.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-muted">
                  No matching records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
