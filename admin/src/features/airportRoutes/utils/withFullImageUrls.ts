import { getFileUrl } from '../../../shared/api/apiUrl'
import type { AirportRoute } from '../types/airportRoute'

// The server sends each image as a short path ("/uploads/airport-routes/photo.jpg").
// This turns every path into a full link the <img> tag can load.
export function withFullImageUrls(route: AirportRoute): AirportRoute {
  const images = route.images.map((image) => {
    return { fileName: image.fileName, url: getFileUrl(image.url) ?? '' }
  })
  return { ...route, images: images }
}
