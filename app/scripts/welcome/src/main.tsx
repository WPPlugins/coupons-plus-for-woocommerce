import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

if (typeof window !== 'undefined') {
  // save the ref for later use
  (window as any).cprdom = [
    window.React,
    window.ReactDOM,
    (window as any).ReactJSXRuntime,
  ];
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
