import { getFileUrl } from '../../../shared/api/apiUrl'
import type { StationRoute } from '../types/stationRoute'

// The server sends each image as a short path ("/uploads/station-routes/photo.jpg").
// This turns every path into a full link the <img> tag can load.
export function withFullImageUrls(route: StationRoute): StationRoute {
  const images = route.images.map((image) => {
    return { fileName: image.fileName, url: getFileUrl(image.url) ?? '' }
  })
  return { ...route, images: images }
}
