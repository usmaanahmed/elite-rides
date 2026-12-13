// Server ko batata hai ke visitor ne kaunsa page khola, aur ke woh abhi bhi site par hai.
// Koi bhi error visitor ko kabhi nahi dikhta: ginti na ho sake to bhi website theek chalti hai.
import { API_URL } from '../../../shared/api/apiUrl'
import { getTabId, getVisitorId } from '../utils/visitorIds'

// index.html wala title (app shuru hote hi yaad kar lete hain). Yeh har page ka apna title nahi
const DEFAULT_TITLE = document.title

// Page ka apna title bhejte hain, default title nahi (admin phir URL se naam bana leta hai)
function getPageTitle(): string {
  if (document.title === DEFAULT_TITLE) {
    return ''
  }
  return document.title.slice(0, 200)
}

async function postAnalytics(endpoint: string, body: object): Promise<void> {
  try {
    // "presence" naam isliye ke ad-blockers "analytics" wale URLs rok dete hain
    await fetch(`${API_URL}/public/presence/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    // Network error: chhor do, agli dafa phir bhej denge
  }
}

// Ek page view ginwata hai
export function sendPageView(path: string): void {
  postAnalytics('page', {
    tabId: getTabId(),
    visitorId: getVisitorId(),
    path: path,
    title: getPageTitle(),
  })
}

// "Main abhi bhi site par hoon" (aur kaunse page par)
export function sendHeartbeat(path: string): void {
  postAnalytics('ping', {
    tabId: getTabId(),
    visitorId: getVisitorId(),
    path: path,
    title: getPageTitle(),
    isActive: document.visibilityState === 'visible',
  })
}

// Tab band ho raha hai. sendBeacon tab band hone ke baad bhi request bhej deta hai
export function sendLeave(): void {
  const url = `${API_URL}/public/presence/leave/${getTabId()}`
  if (typeof navigator.sendBeacon === 'function') {
    navigator.sendBeacon(url)
    return
  }
  fetch(url, { method: 'POST', keepalive: true }).catch(() => {})
}
