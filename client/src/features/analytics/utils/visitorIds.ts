// Visitor aur tab ke random ids. In me koi personal info nahi, sirf ginti ke liye hain.

const VISITOR_ID_STORAGE_KEY = 'elite-rides-visitor-id'

// Random id banata hai, e.g. "3f2b8c1e-...". Purane browsers (ya http) par apna simple tareeqa
function createRandomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const timePart = Date.now().toString(36)
  const randomPart = Math.random().toString(36).slice(2, 12)
  return `${timePart}-${randomPart}`
}

// Is tab (page load) ka id. Refresh par naya banta hai
const TAB_ID = createRandomId()

// Agar browser storage band ho (e.g. private mode), yeh id use hota hai
let fallbackVisitorId = ''

export function getTabId(): string {
  return TAB_ID
}

// Is browser ka id: pehli dafa banta hai, phir hamesha wahi rehta hai ("unique visitors" ginne ke liye)
export function getVisitorId(): string {
  try {
    const savedId = localStorage.getItem(VISITOR_ID_STORAGE_KEY)
    if (savedId) {
      return savedId
    }
    const newId = createRandomId()
    localStorage.setItem(VISITOR_ID_STORAGE_KEY, newId)
    return newId
  } catch {
    if (fallbackVisitorId === '') {
      fallbackVisitorId = createRandomId()
    }
    return fallbackVisitorId
  }
}
