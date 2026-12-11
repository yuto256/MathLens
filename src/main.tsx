import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './styles/index.css'

registerSW({ immediate: true })

// Block iOS Safari's pinch-zoom gesture on the whole app.
document.addEventListener('gesturestart', (event) => event.preventDefault())

const root = document.getElementById('root')
if (!root) throw new Error('#root element is missing from index.html')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
)
