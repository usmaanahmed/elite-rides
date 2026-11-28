import { useQuery } from '@tanstack/react-query'
import { trimTransparentEdges } from '../utils/trimTransparentEdges'

// Gives the vehicle photo without the empty space around it (see trimTransparentEdges).
// React Query remembers the result, so each photo is only trimmed once per visit.
// `data` is null when trimming wasn't possible: then show the original photo.
export function useTrimmedImage(imageUrl: string) {
  return useQuery({
    queryKey: ['trimmed-image', imageUrl],
    queryFn: () => trimTransparentEdges(imageUrl),
    staleTime: Infinity,
    retry: false,
  })
}
