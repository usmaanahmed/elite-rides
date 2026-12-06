// Link to the "all cities" page. With a city id it opens with that city already chosen.
export function buildAllCitiesLink(cityId: string): string {
  if (cityId === '') {
    return '/cities'
  }
  return '/cities?city=' + encodeURIComponent(cityId)
}
