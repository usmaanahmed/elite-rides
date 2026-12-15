// Shrinks a picked photo in the browser before it is uploaded, so the upload is small and fast.
// Big phone / camera photos are resized to fit inside MAX_SIDE_PIXELS and saved as WEBP.

const MAX_SIDE_PIXELS = 1600
const WEBP_QUALITY = 0.8
const SMALL_FILE_BYTES = 150 * 1024

// Gives back a smaller copy of the image. If anything goes wrong, or the copy is not smaller, the original file is returned.
export async function compressImage(file: File): Promise<File> {
  // Already small, nothing to gain
  if (file.size <= SMALL_FILE_BYTES) return file

  try {
    const bitmap = await createImageBitmap(file)

    // Keep the shape of the photo, only make it smaller (never bigger)
    let scale = 1
    const longestSide = Math.max(bitmap.width, bitmap.height)
    if (longestSide > MAX_SIDE_PIXELS) {
      scale = MAX_SIDE_PIXELS / longestSide
    }
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return file
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY))
    if (!blob || blob.size >= file.size) return file

    const newName = file.name.replace(/\.[^.]+$/, '') + '.webp'
    return new File([blob], newName, { type: 'image/webp' })
  } catch {
    return file
  }
}

// Compresses every file in the list (one after the other)
export async function compressImages(files: File[]): Promise<File[]> {
  const smallerFiles: File[] = []
  for (const file of files) {
    smallerFiles.push(await compressImage(file))
  }
  return smallerFiles
}
