import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { App } from './app/app.tsx'
import { enableMocking } from './testing/mocks/index.ts'

// Before the first render, so the app's first requests already reach the fake API.
await enableMocking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
