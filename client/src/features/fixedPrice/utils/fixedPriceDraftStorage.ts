import type { FixedPriceDraft } from '../types/fixedPrice'

// The fixed price booking keeps the chosen vehicle in the browser tab (sessionStorage),
// so a page refresh or the back button doesn't lose it.
const STORAGE_KEY = 'elite-rides-fixed-price-draft'

// Reads the saved draft. Gives null if there is none (or the browser blocks storage).
export function loadFixedPriceDraft(): FixedPriceDraft | null {
  try {
    const text = sessionStorage.getItem(STORAGE_KEY)
    if (!text) {
      return null
    }
    return JSON.parse(text) as FixedPriceDraft
  } catch {
    return null
  }
}

// Remembers the vehicle chosen on the airport page
export function saveFixedPriceDraft(draft: FixedPriceDraft): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
  } catch {
    // Storage is blocked (e.g. private mode). The booking page still works until it is refreshed.
  }
}

// After booking: start fresh next time
export function clearFixedPriceDraft(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do
  }
}
