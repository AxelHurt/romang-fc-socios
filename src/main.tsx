import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CredencialSocio from './CredencialSocio.tsx'
import App from './app.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
