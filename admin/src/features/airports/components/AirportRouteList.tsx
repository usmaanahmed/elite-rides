import {
  ExternalLink,
  GripVertical,
  ImageOff,
  MapPin,
  SquarePen,
  TriangleAlert,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { IconButton } from "../../../shared/components/buttons/IconButton";
import type { AirportRoute } from "../../airportRoutes/types/airportRoute";
import type { Vehicle } from "../../vehicles/types/vehicle";
import { moveRoute } from "../../airportRoutes/utils/moveRoute";

type AirportRouteListProps = {
  airportId: string;
  // The routes of this airport, in the order they are shown
  routes: AirportRoute[];
  // All vehicles (used to show the name, photo and price of the vehicles priced on a route)
  vehicles: Vehicle[];
  // false = the rows can't be dragged (for example while a filter is active)
  canDrag: boolean;
  // Called with the route ids in their new order after a drop
  onReorder: (airportId: string, routeIds: string[]) => void;
  onEdit: (route: AirportRoute) => void;
  onDelete: (route: AirportRoute) => void;
};

// A link that opens the address in Google Maps (no API key needed)
function getGoogleMapsLink(address: string): string {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(address)
  );
}

// Shows e.g. "£60.00"
function formatPrice(price: number): string {
  return "£" + price.toFixed(2);
}

type PricedVehicle = {
  vehicle: Vehicle;
  price: number;
};

// The vehicles that have a price on this route, in the same order as the vehicles list
function getPricedVehicles(
  route: AirportRoute,
  vehicles: Vehicle[],
): PricedVehicle[] {
  const pricedVehicles: PricedVehicle[] = [];
  for (const vehicle of vehicles) {
    const savedPrice = route.prices.find(
      (item) => item.vehicleId === vehicle.id,
    );
    if (savedPrice) {
      pricedVehicles.push({ vehicle: vehicle, price: savedPrice.price });
    }
  }
  return pricedVehicles;
}

// A small strip of the priced vehicles (photo, name and price), or a warning when there are none
function RoutePrices({
  route,
  vehicles,
}: {
  route: AirportRoute;
  vehicles: Vehicle[];
}) {
  const pricedVehicles = getPricedVehicles(route, vehicles);

  if (pricedVehicles.length === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-500">
        <TriangleAlert className="size-3.5" strokeWidth={2} />
        No priced vehicle
      </span>
    );
  }

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-2">
      {pricedVehicles.map((item) => (
        <li
          key={item.vehicle.id}
          className="flex items-center gap-2.5 rounded-xl bg-surface-muted/70 px-2.5 py-1.5"
        >
          {item.vehicle.imageUrl ? (
            <img
              src={item.vehicle.imageUrl}
              alt={item.vehicle.name}
              className="h-7 w-11 shrink-0 object-contain"
            />
          ) : (
            <span className="h-7 w-11 shrink-0" />
          )}
          <span className="min-w-0 leading-tight">
            <span
              className="block truncate text-xs text-muted"
              title={item.vehicle.name}
            >
              {item.vehicle.name}
            </span>
            <span className="block text-sm font-semibold tabular-nums text-ink">
              {formatPrice(item.price)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// The first image of a route (or a placeholder when it has none)
function RouteImage({ route }: { route: AirportRoute }) {
  if (route.images.length === 0) {
    return (
      <span className="grid h-14 w-20 shrink-0 place-items-center rounded-xl border border-line bg-surface-muted text-muted">
        <ImageOff className="size-4" strokeWidth={1.75} />
      </span>
    );
  }

  return (
    <div className="relative h-14 w-20 shrink-0">
      <img
        src={route.images[0].url}
        alt={route.name}
        className="h-14 w-20 rounded-xl border border-line object-cover"
      />
      {route.images.length > 1 && (
        <span className="absolute -bottom-1 -right-1 rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
          +{route.images.length - 1}
        </span>
      )}
    </div>
  );
}

// The routes of one airport as a list of rows. Drag a row by its handle to change the order.
export function AirportRouteList({
  airportId,
  routes,
  vehicles,
  canDrag,
  onReorder,
  onEdit,
  onDelete,
}: AirportRouteListProps) {
  // The id of the route being dragged, and the id of the route it is currently over
  const [draggedRouteId, setDraggedRouteId] = useState<string | null>(null);
  const [dragOverRouteId, setDragOverRouteId] = useState<string | null>(null);

  function handleDragStart(
    event: React.DragEvent<HTMLElement>,
    routeId: string,
  ) {
    // Firefox needs some data set, otherwise the drag does not start
    event.dataTransfer.setData("text/plain", routeId);
    event.dataTransfer.effectAllowed = "move";
    // Show the whole row as the drag picture (not just the small handle)
    const row = event.currentTarget.closest("li");
    if (row) {
      event.dataTransfer.setDragImage(row, 20, 20);
    }
    // Stop the airport card from thinking an airport is being dragged
    event.stopPropagation();
    setDraggedRouteId(routeId);
  }

  function handleDragOver(
    event: React.DragEvent<HTMLElement>,
    routeId: string,
  ) {
    if (draggedRouteId === null) return;
    // Without this the browser does not allow dropping here
    event.preventDefault();
    event.stopPropagation();
    setDragOverRouteId(routeId);
  }

  function resetDrag() {
    setDraggedRouteId(null);
    setDragOverRouteId(null);
  }

  function handleDrop(
    event: React.DragEvent<HTMLElement>,
    targetRouteId: string,
  ) {
    if (draggedRouteId === null) return;
    event.preventDefault();
    event.stopPropagation();

    const fromIndex = routes.findIndex((route) => route.id === draggedRouteId);
    const toIndex = routes.findIndex((route) => route.id === targetRouteId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
      resetDrag();
      return;
    }

    const newRoutes = moveRoute(routes, fromIndex, toIndex);
    const newRouteIds = newRoutes.map((route) => route.id);
    resetDrag();
    onReorder(airportId, newRouteIds);
  }

  return (
    <ul className="space-y-2">
      {routes.map((route) => {
        let rowClassName =
          "border-line bg-surface hover:border-accent/40 hover:shadow-sm";
        if (route.id === draggedRouteId) {
          rowClassName = "border-line bg-surface opacity-40";
        } else if (route.id === dragOverRouteId) {
          rowClassName = "border-accent bg-accent/10";
        }

        return (
          <li
            key={route.id}
            onDragOver={(event) => handleDragOver(event, route.id)}
            onDrop={(event) => handleDrop(event, route.id)}
            className={`flex flex-col gap-3 rounded-2xl border p-3 transition-all ${rowClassName}`}
          >
            <div className="flex items-center gap-3">
              <span
                draggable={canDrag}
                onDragStart={(event) => handleDragStart(event, route.id)}
                onDragEnd={resetDrag}
                title={
                  canDrag ? "Drag to reorder" : "Clear the filters to reorder"
                }
                className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                  canDrag
                    ? "cursor-grab text-muted hover:bg-nav-hover active:cursor-grabbing"
                    : "text-muted/30"
                }`}
              >
                <GripVertical className="size-5" strokeWidth={1.75} />
              </span>

              <RouteImage route={route} />

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{route.name}</p>
                {route.description && (
                  <p className="line-clamp-1 text-sm text-muted">
                    {route.description}
                  </p>
                )}
                <a
                  href={getGoogleMapsLink(route.address)}
                  target="_blank"
                  rel="noreferrer"
                  draggable={false}
                  title="Open in Google Maps"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-accent-ink hover:underline"
                >
                  <MapPin className="size-3.5 shrink-0" strokeWidth={2} />
                  <span className="truncate">{route.address}</span>
                  <ExternalLink className="size-3 shrink-0" strokeWidth={2} />
                </a>
              </div>

              <div className="flex shrink-0 items-center">
                <IconButton
                  icon={SquarePen}
                  label={`Edit ${route.name}`}
                  onClick={() => onEdit(route)}
                />
                <IconButton
                  icon={Trash2}
                  label={`Delete ${route.name}`}
                  onClick={() => onDelete(route)}
                />
              </div>
            </div>

            {/* The prices sit under the route, lined up with its text (after the handle and photo) */}
            <div className="sm:pl-[8.5rem]">
              <RoutePrices route={route} vehicles={vehicles} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
