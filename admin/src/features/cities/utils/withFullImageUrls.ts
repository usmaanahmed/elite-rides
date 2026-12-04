import { getFileUrl } from '../../../shared/api/apiUrl'
import type { City } from '../types/city'

// The server sends each image as a short path ("/uploads/cities/photo.jpg").
// This turns every path into a full link the <img> tag can load.
export function withFullImageUrls(city: City): City {
  const images = city.images.map((image) => {
    return { fileName: image.fileName, url: getFileUrl(image.url) ?? '' }
  })
  return { ...city, images: images }
}
