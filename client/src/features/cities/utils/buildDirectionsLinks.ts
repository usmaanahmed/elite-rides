// Google Maps links for a trip from one address to another (no API key needed)

// Opens the trip in Google Maps (new tab, or the Maps app on phones)
export function buildDirectionsLink(pickupAddress: string, dropoffAddress: string): string {
  return (
    'https://www.google.com/maps/dir/?api=1&origin=' +
    encodeURIComponent(pickupAddress) +
    '&destination=' +
    encodeURIComponent(dropoffAddress)
  )
}

// Small map of the trip, for an <iframe> on the page
export function buildDirectionsEmbedLink(pickupAddress: string, dropoffAddress: string): string {
  return (
    'https://maps.google.com/maps?output=embed&saddr=' +
    encodeURIComponent(pickupAddress) +
    '&daddr=' +
    encodeURIComponent(dropoffAddress)
  )
}
