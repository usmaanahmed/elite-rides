import { useEffect, useState } from 'react'

// The current time (in milliseconds), updated every second.
// Used for text like "Updated 3s ago" that has to count up by itself.
export function useCurrentTime(): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return now
}
