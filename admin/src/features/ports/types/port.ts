// One saved image of a port
export type PortImage = {
  // Name of the file on the server, used to tell the server which image to remove
  fileName: string
  // Full link the <img> tag can load
  url: string
}

// The price of one vehicle at a port, as saved on the server
export type PortPrice = {
  vehicleId: string
  price: number
}

// One vehicle row in the port form. The price is kept as text while the admin types ("" = not offered here).
export type PortPriceFormValue = {
  vehicleId: string
  vehicleName: string
  price: string
}

// A port as saved on the server
export type Port = {
  id: string
  name: string
  description: string
  // Address chosen from Google suggestions
  address: string
  prices: PortPrice[]
  images: PortImage[]
}

// A port ready to be sent to the server
export type NewPort = {
  name: string
  description: string
  address: string
  // Only the vehicles that have a price
  prices: PortPrice[]
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the Port form
export type PortFormValues = {
  name: string
  description: string
  address: string
  prices: PortPriceFormValue[]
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
  address: string
  images: PortImagesFilter
}
