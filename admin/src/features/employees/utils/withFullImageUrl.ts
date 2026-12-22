import { getFileUrl } from '../../../shared/api/apiUrl'
import type { Employee } from '../types/employee'

// The server sends the image as a short path ("/uploads/employees/photo.png").
// This turns it into a full link the <img> tag can load.
export function withFullImageUrl(employee: Employee): Employee {
  return { ...employee, imageUrl: getFileUrl(employee.imageUrl) }
}
