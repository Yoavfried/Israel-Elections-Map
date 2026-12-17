import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Load the identical, independently shipped map header after the app styles.
const headerStyles = document.createElement('link')
headerStyles.rel = 'stylesheet'
headerStyles.href = `${import.meta.env.BASE_URL}map-header.css`
headerStyles.dataset.mapHeaderStylesheet = ''
document.head.appendChild(headerStyles)

const root = document.getElementById('root')
if (!root) {
  throw new Error('Missing #root application container')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
