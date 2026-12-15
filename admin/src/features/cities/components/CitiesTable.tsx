import { useState } from 'react'
import type { CityRoute } from '../../cityRoutes/types/cityRoute'
import type { Vehicle } from '../../vehicles/types/vehicle'
import type { City } from '../types/city'
import { CityCard } from './CityCard'

type CitiesTableProps = {
  cities: City[]
  vehicles: Vehicle[]
  // Dragging only works when the whole list is shown (not when a filter hides some cities)
  canDrag: boolean
  onEdit: (city: City) => void
  onDelete: (city: City) => void
  // Called after a city is dropped, with the city ids in the new order
  onReorder: (cityIds: string[]) => void
  onAddRoute: (city: City) => void
  onEditRoute: (route: CityRoute) => void
  onDeleteRoute: (route: CityRoute) => void
  onReorderRoutes: (cityId: string, routeIds: string[], page: number) => void
}

// All cities as cards, in the order the admin chose. Drag a card by its handle to change the order.
// The website shows the cities (and their routes) in this same order.
export function CitiesTable({
  cities,
  vehicles,
  canDrag,
  onEdit,
  onDelete,
  onReorder,
  onAddRoute,
  onEditRoute,
  onDeleteRoute,
  onReorderRoutes,
}: CitiesTableProps) {
  // The id of the city being dragged right now ('' = no city is being dragged)
  const [draggedId, setDraggedId] = useState('')
  // The id of the city the dragged city is hovering over
  const [hoverId, setHoverId] = useState('')

  function handleDragStart(event: React.DragEvent<HTMLElement>, cityId: string) {
    // Firefox needs some data set, otherwise the drag does not start
    event.dataTransfer.setData('text/plain', cityId)
    event.dataTransfer.effectAllowed = 'move'
    // Show the whole card as the drag picture (not just the small handle)
    const card = event.currentTarget.closest('[data-city-card]')
    if (card) {
      event.dataTransfer.setDragImage(card, 20, 20)
    }
    setDraggedId(cityId)
  }

  function handleDragEnd() {
    setDraggedId('')
    setHoverId('')
  }

  // Moves the dragged city to the place of the card it was dropped on
  function handleDrop(targetId: string) {
    if (draggedId === '' || draggedId === targetId) {
      handleDragEnd()
      return
    }

    const newIds: string[] = []
    for (const city of cities) {
      if (city.id !== draggedId) {
        newIds.push(city.id)
      }
    }
    const targetIndex = newIds.indexOf(targetId)
    const draggedIndex = cities.findIndex((city) => city.id === draggedId)
    const targetOriginalIndex = cities.findIndex((city) => city.id === targetId)
    // Dragging down: the dragged city goes after the target. Dragging up: before it.
    if (draggedIndex < targetOriginalIndex) {
      newIds.splice(targetIndex + 1, 0, draggedId)
    } else {
      newIds.splice(targetIndex, 0, draggedId)
    }

    handleDragEnd()
    onReorder(newIds)
  }

  if (cities.length === 0) {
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
          ? 'Drag cities or routes by their handle to change the order. The website shows the same order.'
          : 'Clear the filters above to drag and change the order.'}
      </p>

      {cities.map((city) => (
        <div
          key={city.id}
          onDragOver={(event) => {
            // Only react when a city is dragged (a route being dragged is handled by its own list)
            if (draggedId === '') return
            // Without this the browser does not allow dropping here
            event.preventDefault()
            setHoverId(city.id)
          }}
          onDrop={(event) => {
            if (draggedId === '') return
            event.preventDefault()
            handleDrop(city.id)
          }}
        >
          <CityCard
            city={city}
            vehicles={vehicles}
            canDrag={canDrag}
            isDragged={city.id === draggedId}
            isDropTarget={city.id === hoverId && draggedId !== '' && draggedId !== city.id}
            onCityDragStart={handleDragStart}
            onCityDragEnd={handleDragEnd}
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
