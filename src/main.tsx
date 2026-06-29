import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CredencialSocio from './CredencialSocio.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CredencialSocio />
  </StrictMode>,
)
