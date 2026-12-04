// One saved image of a port
export type PortImage = {
  // Name of the file on the server, used to tell the server which image to remove
  fileName: string
  // Full link the <img> tag can load
  url: string
}

// A port as saved on the server (its address, description and prices live in its routes)
export type Port = {
  id: string
  name: string
  // Google Maps address of the port ("" if not set)
  address: string
  images: PortImage[]
}

// A port ready to be sent to the server
export type NewPort = {
  name: string
  address: string
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the Port form
export type PortFormValues = {
  name: string
  address: string
  // Saved images that are kept (the admin can remove some of them)
  existingImages: PortImage[]
  // Newly picked images that are not uploaded yet
  newImages: File[]
}

// Which images the filter bar shows
export type PortImagesFilter = 'all' | 'with-images' | 'without-images'

// The values in the filter bar above the table
export type PortFilterValues = {
  name: string
  images: PortImagesFilter
}
