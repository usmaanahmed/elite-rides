import { getFileUrl } from '../../../shared/api/apiUrl'
import type { PortRoute } from '../types/portRoute'

// The server sends each image as a short path ("/uploads/port-routes/photo.jpg").
// This turns every path into a full link the <img> tag can load.
export function withFullImageUrls(route: PortRoute): PortRoute {
  const images = route.images.map((image) => {
    return { fileName: image.fileName, url: getFileUrl(image.url) ?? '' }
  })
  return { ...route, images: images }
}
