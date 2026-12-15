// One saved image of a city
export type CityImage = {
  // Name of the file on the server, used to tell the server which image to remove
  fileName: string
  // Full link the <img> tag can load
  url: string
}

// A city as saved on the server (its routes and prices are shown inside the city card)
export type City = {
  id: string
  name: string
  // Google Maps location of the city
  address: string
  description: string
  images: CityImage[]
}

// A city ready to be sent to the server
export type NewCity = {
  name: string
  address: string
  description: string
  // Images picked from the computer (new files only)
  newImages: File[]
  // File names of saved images to delete (only used when editing)
  removedImages: string[]
}

// The values exactly as they sit in the City form
export type CityFormValues = {
  name: string
  address: string
  description: string
  // Saved images that are kept (the admin can remove some of them)
  existingImages: CityImage[]
  // Newly picked images that are not uploaded yet
  newImages: File[]
}

// Which images the filter bar shows
export type CityImagesFilter = 'all' | 'with-images' | 'without-images'

// The values in the filter bar above the table
export type CityFilterValues = {
  name: string
  images: CityImagesFilter
}
