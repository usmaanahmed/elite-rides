import type { Port, PortFilterValues } from '../types/port'

// Keeps only the ports that match the filter bar (name, address and images)
export function filterPorts(ports: Port[], filters: PortFilterValues): Port[] {
  const nameText = filters.name.trim().toLowerCase()
  const addressText = filters.address.trim().toLowerCase()
  const matches: Port[] = []

  for (const port of ports) {
    if (nameText !== '' && !port.name.toLowerCase().includes(nameText)) {
      continue
    }
    if (addressText !== '' && !port.address.toLowerCase().includes(addressText)) {
      continue
    }
    if (filters.images === 'with-images' && port.images.length === 0) {
      continue
    }
    if (filters.images === 'without-images' && port.images.length > 0) {
      continue
    }
    matches.push(port)
  }
  return matches
}
