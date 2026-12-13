// Website ke har page par chalta hai (RootLayout me lagaya hai) aur admin panel ke
// "Website Traffic" page ko live data deta hai:
// - Page badalte hi: server ko batao (live list), aur 1.5 second baad page view gino
// - Har 15 second: "abhi bhi site par hoon"
// - Tab band hone par: "chala gaya"
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { sendHeartbeat, sendLeave, sendPageView } from '../api/analyticsApi'

const HEARTBEAT_INTERVAL_MS = 15 * 1000

// Thora ruk kar page view ginte hain taake page apna title (e.g. airport ka naam) laga le
const PAGE_VIEW_DELAY_MS = 1500

export function useVisitorTracking(): void {
  const location = useLocation()
  const path = location.pathname

  // Har naye page par
  useEffect(() => {
    sendHeartbeat(path)
    const timer = window.setTimeout(() => sendPageView(path), PAGE_VIEW_DELAY_MS)
    // Agar visitor 1.5 second se pehle hi doosre page par chala gaya, to yeh view nahi gina jata
    return () => window.clearTimeout(timer)
  }, [path])

  // Ek hi dafa: timer aur browser events
  useEffect(() => {
    function sendCurrentHeartbeat() {
      sendHeartbeat(window.location.pathname)
    }

    const timer = window.setInterval(sendCurrentHeartbeat, HEARTBEAT_INTERVAL_MS)
    // Tab saamne aaya / peeche gaya: foran batao (admin par "Active" / "Idle")
    document.addEventListener('visibilitychange', sendCurrentHeartbeat)
    // Tab band hua (ya doosri website par gaye)
    window.addEventListener('pagehide', sendLeave)
    // "Back" button se wapas aaye (browser ne page yaad rakha tha)
    window.addEventListener('pageshow', sendCurrentHeartbeat)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', sendCurrentHeartbeat)
      window.removeEventListener('pagehide', sendLeave)
      window.removeEventListener('pageshow', sendCurrentHeartbeat)
    }
  }, [])
}
