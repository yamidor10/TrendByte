/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente Navbar
 *  Archivo: src/components/Navbar.jsx
 *
 *  Barra de navegación superior fija con:
 *  - Logo TrendByte con gradiente animado
 *  - Navegación con indicador de sección activa
 *  - Badge de estado del sistema IA (TrendBot Online)
 *  - Botón CTA de acción principal
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from 'react'
import { Zap, ShoppingCart, Menu, X, Cpu, ChevronRight } from 'lucide-react'

/**
 * Componente Navbar — Barra de navegación principal de TrendByte.
 *
 * @param {{ seccionActiva: string, onNavegar: Function }} props
 */
export default function Navbar({ seccionActiva = 'inicio', onNavegar }) {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [scrolled,    setScrolled]    = useState(false)

  // Detectar scroll para cambiar estilo de la navbar
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Cerrar menú móvil al cambiar de sección
  const handleNavegar = (seccion) => {
    onNavegar?.(seccion)
    setMenuAbierto(false)
  }

  const enlaces = [
    { id: 'inicio',   label: 'Inicio'   },
    { id: 'catalogo', label: 'Catálogo' },
    { id: 'nosotros', label: 'Nosotros' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-tb-bg/90 backdrop-blur-md border-b border-tb-border shadow-card'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo TrendByte ──────────────────────────────────────────────── */}
          <button
            id="nav-logo-trendbyte"
            onClick={() => handleNavegar('inicio')}
            className="flex items-center gap-2.5 group"
            aria-label="Ir a inicio TrendByte"
          >
            {/* Ícono con gradiente animado */}
            <div className="relative w-8 h-8 flex items-center justify-center rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-tb-cyan to-tb-purple opacity-90 group-hover:opacity-100 transition-opacity" />
              <Zap className="relative z-10 w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            {/* Wordmark */}
            <span className="text-lg font-bold">
              <span className="text-gradient">Trend</span>
              <span className="text-tb-text">Byte</span>
            </span>
          </button>

          {/* ── Navegación Desktop ──────────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-1">
            {enlaces.map(({ id, label }) => (
              <button
                key={id}
                id={`nav-link-${id}`}
                onClick={() => handleNavegar(id)}
                className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  seccionActiva === id
                    ? 'text-tb-cyan bg-tb-cyan/10'
                    : 'text-tb-muted hover:text-tb-text hover:bg-white/5'
                }`}
              >
                {label}
                {/* Indicador activo */}
                {seccionActiva === id && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-tb-cyan" />
                )}
              </button>
            ))}
          </div>

          {/* ── Controles derechos ──────────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-3">

            {/* Badge de estado IA */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-tb-surface border border-tb-border">
              <div className="ai-status-dot" />
              <Cpu className="w-3 h-3 text-tb-cyan" />
              <span className="text-xs text-tb-muted font-medium">TrendBot Online</span>
            </div>

            {/* Botón CTA */}
            <button
              id="nav-cta-comprar"
              onClick={() => handleNavegar('catalogo')}
              className="btn-primary"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Ver Catálogo</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* ── Botón Menú Móvil ────────────────────────────────────────────── */}
          <button
            id="nav-menu-mobile"
            className="md:hidden p-2 rounded-lg text-tb-muted hover:text-tb-text hover:bg-white/5 transition-colors"
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          >
            {menuAbierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* ── Menú Móvil Desplegable ────────────────────────────────────────── */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          menuAbierto ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-tb-bg/95 backdrop-blur-md border-b border-tb-border px-4 py-3 space-y-1">
          {enlaces.map(({ id, label }) => (
            <button
              key={id}
              id={`nav-mobile-${id}`}
              onClick={() => handleNavegar(id)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                seccionActiva === id
                  ? 'text-tb-cyan bg-tb-cyan/10'
                  : 'text-tb-muted hover:text-tb-text hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
          {/* Badge IA móvil */}
          <div className="flex items-center gap-2 px-4 py-2">
            <div className="ai-status-dot" />
            <span className="text-xs text-tb-muted">TrendBot Online</span>
          </div>
        </div>
      </div>
    </header>
  )
}
