import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startSiteSettings } from './lib/siteSettings'

const root = createRoot(document.getElementById('root')!)
// la setări noi (din panoul admin sau de pe server), site-ul se desenează din nou, cu valorile noi
let version = 0
startSiteSettings(() => {
  version += 1
  root.render(
    <StrictMode>
      <App key={version} />
    </StrictMode>,
  )
})
