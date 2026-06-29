/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente ProductCard
 *  Archivo: src/components/ProductCard.jsx
 *
 *  Tarjeta de producto con diseño glassmorphism premium:
 *  - Imagen simulada temática por categoría (SVG inline)
 *  - Badge de categoría con color semántico
 *  - Precio formateado en COP
 *  - Indicador de stock semafórico
 *  - Botón de compra animado con integración LogiQuick
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from 'react'
import { ShoppingCart, Package, AlertTriangle, CheckCircle, Cpu, Zap } from 'lucide-react'
import { calcularLogistica } from '../services/logiQuickService.js'
import { NIVELES_ALERTA } from '../services/stockPredictorService.js'

// ─── Formateo de precio en COP ────────────────────────────────────────────────
const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-CO', {
    style:                 'currency',
    currency:              'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio)

// ─── Colores de badge por categoría ──────────────────────────────────────────
const COLORES_CATEGORIA = {
  'Smartphones':  { bg: 'rgba(6,182,212,0.15)',   text: '#06b6d4', border: 'rgba(6,182,212,0.3)'   },
  'Laptops':      { bg: 'rgba(139,92,246,0.15)',  text: '#a78bfa', border: 'rgba(139,92,246,0.3)'  },
  'Audio':        { bg: 'rgba(236,72,153,0.15)',  text: '#ec4899', border: 'rgba(236,72,153,0.3)'  },
  'Tablets':      { bg: 'rgba(16,185,129,0.15)',  text: '#10b981', border: 'rgba(16,185,129,0.3)'  },
  'Gaming':       { bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b', border: 'rgba(245,158,11,0.3)'  },
  'Accesorios':   { bg: 'rgba(248,113,113,0.15)', text: '#f87171', border: 'rgba(248,113,113,0.3)' },
  'Smartwatches': { bg: 'rgba(99,102,241,0.15)',  text: '#818cf8', border: 'rgba(99,102,241,0.3)'  },
  'Cámaras':      { bg: 'rgba(52,211,153,0.15)',  text: '#34d399', border: 'rgba(52,211,153,0.3)'  },
}

// ─── Imágenes SVG temáticas por categoría ────────────────────────────────────
const ImagenCategoria = ({ categoria, className = '' }) => {
  const renderIcono = () => {
    switch (categoria) {
      case 'Smartphones':
        return (
          <svg viewBox="0 0 80 80" className={className} fill="none">
            <rect x="25" y="10" width="30" height="60" rx="6" fill="rgba(6,182,212,0.1)" stroke="rgba(6,182,212,0.4)" strokeWidth="1.5"/>
            <rect x="29" y="18" width="22" height="36" rx="2" fill="rgba(6,182,212,0.08)" stroke="rgba(6,182,212,0.2)" strokeWidth="1"/>
            <circle cx="40" cy="62" r="3" fill="rgba(6,182,212,0.5)"/>
            <rect x="35" y="13" width="10" height="1.5" rx="1" fill="rgba(6,182,212,0.4)"/>
            <line x1="33" y1="26" x2="47" y2="26" stroke="rgba(6,182,212,0.3)" strokeWidth="1"/>
            <line x1="33" y1="30" x2="44" y2="30" stroke="rgba(6,182,212,0.2)" strokeWidth="1"/>
            <line x1="33" y1="34" x2="41" y2="34" stroke="rgba(6,182,212,0.2)" strokeWidth="1"/>
          </svg>
        )
      case 'Laptops':
        return (
          <svg viewBox="0 0 80 80" className={className} fill="none">
            <rect x="15" y="20" width="50" height="32" rx="4" fill="rgba(139,92,246,0.1)" stroke="rgba(139,92,246,0.4)" strokeWidth="1.5"/>
            <rect x="19" y="24" width="42" height="24" rx="2" fill="rgba(139,92,246,0.08)" stroke="rgba(139,92,246,0.2)" strokeWidth="1"/>
            <path d="M10 52 L70 52 L75 60 L5 60 Z" fill="rgba(139,92,246,0.08)" stroke="rgba(139,92,246,0.3)" strokeWidth="1.5"/>
            <rect x="32" y="56" width="16" height="2" rx="1" fill="rgba(139,92,246,0.4)"/>
            <line x1="25" y1="32" x2="55" y2="32" stroke="rgba(139,92,246,0.3)" strokeWidth="1"/>
            <line x1="25" y1="36" x2="50" y2="36" stroke="rgba(139,92,246,0.2)" strokeWidth="1"/>
          </svg>
        )
      case 'Audio':
        return (
          <svg viewBox="0 0 80 80" className={className} fill="none">
            <path d="M20 35 Q20 20 40 20 Q60 20 60 35" stroke="rgba(236,72,153,0.5)" strokeWidth="2.5" fill="none"/>
            <rect x="15" y="33" width="10" height="18" rx="5" fill="rgba(236,72,153,0.15)" stroke="rgba(236,72,153,0.4)" strokeWidth="1.5"/>
            <rect x="55" y="33" width="10" height="18" rx="5" fill="rgba(236,72,153,0.15)" stroke="rgba(236,72,153,0.4)" strokeWidth="1.5"/>
            <circle cx="40" cy="42" r="8" fill="rgba(236,72,153,0.08)" stroke="rgba(236,72,153,0.3)" strokeWidth="1.5"/>
            <circle cx="40" cy="42" r="3" fill="rgba(236,72,153,0.4)"/>
          </svg>
        )
      case 'Tablets':
        return (
          <svg viewBox="0 0 80 80" className={className} fill="none">
            <rect x="18" y="12" width="44" height="56" rx="6" fill="rgba(16,185,129,0.1)" stroke="rgba(16,185,129,0.4)" strokeWidth="1.5"/>
            <rect x="22" y="18" width="36" height="44" rx="3" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.2)" strokeWidth="1"/>
            <circle cx="40" cy="66" r="2.5" fill="rgba(16,185,129,0.5)"/>
            <line x1="28" y1="28" x2="52" y2="28" stroke="rgba(16,185,129,0.3)" strokeWidth="1"/>
            <line x1="28" y1="33" x2="47" y2="33" stroke="rgba(16,185,129,0.2)" strokeWidth="1"/>
            <rect x="28" y="38" width="24" height="14" rx="2" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.2)" strokeWidth="1"/>
          </svg>
        )
      case 'Gaming':
        return (
          <svg viewBox="0 0 80 80" className={className} fill="none">
            <rect x="15" y="28" width="50" height="28" rx="14" fill="rgba(245,158,11,0.1)" stroke="rgba(245,158,11,0.4)" strokeWidth="1.5"/>
            <circle cx="27" cy="42" r="5" fill="rgba(245,158,11,0.08)" stroke="rgba(245,158,11,0.3)" strokeWidth="1.5"/>
            <line x1="24" y1="42" x2="30" y2="42" stroke="rgba(245,158,11,0.4)" strokeWidth="1.5"/>
            <line x1="27" y1="39" x2="27" y2="45" stroke="rgba(245,158,11,0.4)" strokeWidth="1.5"/>
            <circle cx="53" cy="40" r="1.5" fill="rgba(245,158,11,0.5)"/>
            <circle cx="57" cy="43" r="1.5" fill="rgba(245,158,11,0.4)"/>
            <circle cx="53" cy="46" r="1.5" fill="rgba(245,158,11,0.4)"/>
            <circle cx="49" cy="43" r="1.5" fill="rgba(245,158,11,0.3)"/>
          </svg>
        )
      default:
        return (
          <svg viewBox="0 0 80 80" className={className} fill="none">
            <rect x="20" y="20" width="40" height="40" rx="8" fill="rgba(6,182,212,0.1)" stroke="rgba(6,182,212,0.4)" strokeWidth="1.5"/>
            <circle cx="40" cy="40" r="10" fill="rgba(6,182,212,0.15)" stroke="rgba(6,182,212,0.3)" strokeWidth="1.5"/>
            <circle cx="40" cy="40" r="3" fill="rgba(6,182,212,0.5)"/>
          </svg>
        )
    }
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      {renderIcono()}
    </div>
  )
}

// ─── Indicador de nivel de stock ──────────────────────────────────────────────
const IndicadorStock = ({ stock, nivelAlerta }) => {
  if (nivelAlerta === NIVELES_ALERTA.CRITICO) {
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-red-400">
        <AlertTriangle className="w-3 h-3" />
        {stock === 0 ? 'Sin stock' : `Solo ${stock} unidades`}
      </span>
    )
  }
  if (nivelAlerta === NIVELES_ALERTA.BAJO) {
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-yellow-400">
        <Package className="w-3 h-3" />
        Últimas {stock} unidades
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
      <CheckCircle className="w-3 h-3" />
      {stock} disponibles
    </span>
  )
}

/**
 * Componente ProductCard — Tarjeta de producto individual.
 *
 * @param {{
 *   producto:     { sku, nombre, descripcion, precio, stock_disponible, categoria },
 *   nivelAlerta:  string,
 *   municipioUsuario: string
 * }} props
 */
export default function ProductCard({ producto, nivelAlerta = 'normal', municipioUsuario = 'Pasto' }) {
  const [comprando,   setComprando]   = useState(false)
  const [compraOk,    setCompraOk]    = useState(false)
  const [mostrarInfo, setMostrarInfo] = useState(false)

  const colores    = COLORES_CATEGORIA[producto.categoria] || COLORES_CATEGORIA['Smartphones']
  const logistica  = calcularLogistica(municipioUsuario)
  const sinStock   = producto.stock_disponible === 0

  // Simular proceso de compra con feedback visual
  const handleComprar = async () => {
    if (sinStock || comprando) return

    setComprando(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setComprando(false)
    setCompraOk(true)
    setTimeout(() => setCompraOk(false), 3000)
  }

  return (
    <article
      id={`producto-card-${producto.sku}`}
      className="glass-card group flex flex-col h-full overflow-hidden animate-fade-in cursor-pointer"
      onClick={() => setMostrarInfo(!mostrarInfo)}
    >
      {/* ── Imagen del producto ─────────────────────────────────────────────── */}
      <div className="relative h-44 bg-gradient-to-br from-tb-surface2 to-tb-surface overflow-hidden">
        {/* Glow decorativo de fondo */}
        <div
          className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse at center, ${colores.text} 0%, transparent 70%)`,
          }}
        />
        {/* Imagen SVG temática */}
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <ImagenCategoria
            categoria={producto.categoria}
            className="w-32 h-32 transition-transform duration-500 group-hover:scale-110"
          />
        </div>

        {/* Badge de categoría */}
        <div className="absolute top-3 left-3">
          <span
            className="badge text-xs font-semibold"
            style={{
              background: colores.bg,
              color:      colores.text,
              border:     `1px solid ${colores.border}`,
            }}
          >
            {producto.categoria}
          </span>
        </div>

        {/* Badge de SKU */}
        <div className="absolute top-3 right-3">
          <span className="font-mono text-[10px] text-tb-faint bg-black/30 px-2 py-0.5 rounded">
            {producto.sku}
          </span>
        </div>

        {/* Overlay con descripción al hacer hover */}
        <div
          className={`absolute inset-0 bg-tb-bg/85 backdrop-blur-sm p-4 flex items-center transition-all duration-300 ${
            mostrarInfo ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p className="text-xs text-tb-muted leading-relaxed line-clamp-5">
            {producto.descripcion}
          </p>
        </div>
      </div>

      {/* ── Información del producto ────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Nombre */}
        <h3 className="font-semibold text-tb-text text-sm leading-snug line-clamp-2 group-hover:text-tb-cyan transition-colors duration-200">
          {producto.nombre}
        </h3>

        {/* Precio */}
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-gradient">
            {formatearPrecio(producto.precio)}
          </span>
          <span className="text-xs text-tb-faint">COP</span>
        </div>

        {/* Stock */}
        <div className="flex items-center justify-between">
          <IndicadorStock stock={producto.stock_disponible} nivelAlerta={nivelAlerta} />

          {/* Info de entrega */}
          <span className="text-xs text-tb-faint">
            🚚 {logistica.tiempo_dias}d hábiles
          </span>
        </div>

        {/* Separador */}
        <div className="h-px bg-tb-border" />

        {/* Info logística */}
        <div className="flex items-center gap-1.5 text-xs text-tb-faint">
          <Cpu className="w-3 h-3 text-tb-purple flex-shrink-0" />
          <span>LogiQuick: {logistica.transportadora}</span>
        </div>

        {/* Botón de compra */}
        <button
          id={`btn-comprar-${producto.sku}`}
          onClick={(e) => { e.stopPropagation(); handleComprar() }}
          disabled={sinStock || comprando}
          className={`mt-auto w-full flex items-center justify-center gap-2 py-3 sm:py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 min-h-[48px] sm:min-h-0 relative z-10 ${
            sinStock
              ? 'bg-tb-surface2 text-tb-faint cursor-not-allowed border border-tb-border'
              : compraOk
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : comprando
                  ? 'bg-tb-cyan/10 text-tb-cyan cursor-wait border border-tb-cyan/20'
                  : 'btn-primary'
          }`}
          aria-label={`Comprar ${producto.nombre}`}
        >
          {compraOk ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>¡Añadido al carrito!</span>
            </>
          ) : comprando ? (
            <>
              <Zap className="w-4 h-4 animate-pulse" />
              <span>Procesando...</span>
            </>
          ) : sinStock ? (
            <>
              <Package className="w-4 h-4" />
              <span>Sin stock</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              <span>Comprar ahora</span>
            </>
          )}
        </button>
      </div>
    </article>
  )
}
