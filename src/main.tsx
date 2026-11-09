import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './site/fonts'
import './site/site.css'
import './studio.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
