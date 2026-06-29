/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Punto de Entrada de React
 *  Archivo: src/main.jsx
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Montar la aplicación React en el elemento #root del index.html
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
