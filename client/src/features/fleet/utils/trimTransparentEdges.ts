// Vehicle photos are transparent PNGs, but every photo has a different amount of empty
// (see-through) space around the vehicle. That makes the vehicles look higher or lower
// and bigger or smaller on the fleet cards.
// This file cuts that empty space off, so only the vehicle itself is left.

// Very big photos are made smaller first (the card is only ~340px wide), so the check stays fast
const MAX_IMAGE_WIDTH = 1000

// A pixel counts as "part of the vehicle" when it is more visible than this (0 = invisible, 255 = solid).
// A small number skips almost-invisible dust/haze at the edges of some photos.
const MIN_VISIBLE_ALPHA = 12

// The box around the visible part of the photo, in pixels
type VisibleArea = {
  left: number
  top: number
  width: number
  height: number
}

// Loads a photo from the server. `crossOrigin` lets us read its pixels later
// (the server allows this through its CORS setting).
function loadImage(imageUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load image: ' + imageUrl))
    image.src = imageUrl
  })
}

// Goes over every pixel and finds the smallest box that holds all visible pixels.
// Returns null when the whole photo is see-through.
function findVisibleArea(pixels: ImageData): VisibleArea | null {
  let left = pixels.width
  let top = pixels.height
  let right = -1
  let bottom = -1

  for (let y = 0; y < pixels.height; y++) {
    for (let x = 0; x < pixels.width; x++) {
      // Every pixel has 4 numbers: red, green, blue, alpha. Alpha is the 4th one.
      const alpha = pixels.data[(y * pixels.width + x) * 4 + 3]

      if (alpha > MIN_VISIBLE_ALPHA) {
        if (x < left) left = x
        if (x > right) right = x
        if (y < top) top = y
        if (y > bottom) bottom = y
      }
    }
  }

  if (right === -1) {
    return null
  }

  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

// Returns a new image link (data URL) with only the vehicle, without the empty space around it.
// Returns null if it can't (photo failed to load, or the browser blocked reading it),
// then the card simply shows the original photo.
export async function trimTransparentEdges(imageUrl: string): Promise<string | null> {
  try {
    const image = await loadImage(imageUrl)

    // Draw the photo on a hidden canvas (made smaller if it is very big)
    let scale = 1
    if (image.naturalWidth > MAX_IMAGE_WIDTH) {
      scale = MAX_IMAGE_WIDTH / image.naturalWidth
    }
    const fullCanvas = document.createElement('canvas')
    fullCanvas.width = Math.round(image.naturalWidth * scale)
    fullCanvas.height = Math.round(image.naturalHeight * scale)
    const fullContext = fullCanvas.getContext('2d')
    if (!fullContext) {
      return null
    }
    fullContext.drawImage(image, 0, 0, fullCanvas.width, fullCanvas.height)

    const pixels = fullContext.getImageData(0, 0, fullCanvas.width, fullCanvas.height)
    const area = findVisibleArea(pixels)
    if (!area) {
      return null
    }

    // Copy only the visible part onto a second canvas, and turn it into an image link
    const trimmedCanvas = document.createElement('canvas')
    trimmedCanvas.width = area.width
    trimmedCanvas.height = area.height
    const trimmedContext = trimmedCanvas.getContext('2d')
    if (!trimmedContext) {
      return null
    }
    trimmedContext.drawImage(fullCanvas, area.left, area.top, area.width, area.height, 0, 0, area.width, area.height)

    return trimmedCanvas.toDataURL('image/png')
  } catch {
    return null
  }
}
