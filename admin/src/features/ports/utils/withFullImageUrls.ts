import { getFileUrl } from '../../../shared/api/apiUrl'
import type { Port } from '../types/port'

// The server sends each image as a short path ("/uploads/ports/photo.jpg").
// This turns every path into a full link the <img> tag can load.
export function withFullImageUrls(port: Port): Port {
  const images = port.images.map((image) => {
    return { fileName: image.fileName, url: getFileUrl(image.url) ?? '' }
  })
  return { ...port, images: images }
}
