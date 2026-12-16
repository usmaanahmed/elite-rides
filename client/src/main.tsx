import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// After a new deploy, an old open tab asks for page files that no longer exist ("Failed to fetch dynamically imported module").
// Vite tells us about it here, so we reload once to get the newest version. The flag stops an endless reload loop.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  if (sessionStorage.getItem('reloaded-after-deploy') === 'yes') {
    return
  }
  sessionStorage.setItem('reloaded-after-deploy', 'yes')
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
