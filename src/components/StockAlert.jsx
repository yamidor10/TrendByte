/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente StockAlert
 *  Archivo: src/components/StockAlert.jsx
 *
 *  Banner deslizante de alertas de inventario.
 *  Muestra productos con stock crítico o bajo en la parte superior del catálogo.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from 'react'
import { AlertTriangle, X, TrendingDown, RefreshCw } from 'lucide-react'
import { NIVELES_ALERTA } from '../services/stockPredictorService.js'

/**
 * Componente StockAlert — Banner de alertas de inventario.
 *
 * @param {{
 *   alertas:        Array,
 *   resumen:        { critico: number, bajo: number, normal: number, exceso: number },
 *   cargando:       boolean,
 *   onRefrescar:    Function
 * }} props
 */
export default function StockAlert({ alertas = [], resumen = {}, cargando = false, onRefrescar }) {
  const [cerrado, setCerrado] = useState(false)
  const [expandido, setExpandido] = useState(false)

  // Solo mostrar si hay alertas críticas o bajas
  const alertasImportantes = alertas.filter(a =>
    a.nivelAlerta === NIVELES_ALERTA.CRITICO ||
    a.nivelAlerta === NIVELES_ALERTA.BAJO
  )

  if (cerrado || alertasImportantes.length === 0) return null

  const hayCriticos = (resumen.critico || 0) > 0

  return (
    <div
      id="stock-alert-banner"
      className={`relative rounded-xl border overflow-hidden animate-slide-up transition-all duration-300 ${
        hayCriticos
          ? 'bg-red-950/30 border-red-500/30'
          : 'bg-yellow-950/30 border-yellow-500/30'
      }`}
    >
      {/* ── Borde superior decorativo ──────────────────────────────────────── */}
      <div
        className={`absolute top-0 left-0 right-0 h-0.5 ${
          hayCriticos
            ? 'bg-gradient-to-r from-transparent via-red-500 to-transparent'
            : 'bg-gradient-to-r from-transparent via-yellow-500 to-transparent'
        }`}
      />

      <div className="p-4">
        {/* ── Cabecera ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Ícono animado */}
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                hayCriticos ? 'bg-red-500/20' : 'bg-yellow-500/20'
              }`}
            >
              {hayCriticos
                ? <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
                : <TrendingDown className="w-4 h-4 text-yellow-400" />
              }
            </div>

            {/* Texto de alerta */}
            <div>
              <p className={`text-sm font-semibold ${hayCriticos ? 'text-red-400' : 'text-yellow-400'}`}>
                {hayCriticos
                  ? `⚠️ ${resumen.critico} producto${resumen.critico > 1 ? 's' : ''} con stock crítico`
                  : `📦 ${resumen.bajo} producto${resumen.bajo > 1 ? 's' : ''} con stock bajo`
                }
              </p>
              <p className="text-xs text-tb-faint mt-0.5">
                Sistema StockPredictor — Análisis en tiempo real
              </p>
            </div>
          </div>

          {/* Controles */}
          <div className="flex items-center gap-2">
            <button
              id="stock-alert-expandir"
              onClick={() => setExpandido(!expandido)}
              className="text-xs text-tb-muted hover:text-tb-text px-2 py-1 rounded-lg hover:bg-white/5 transition-colors"
            >
              {expandido ? 'Ocultar' : 'Ver todos'}
            </button>

            <button
              id="stock-alert-refrescar"
              onClick={onRefrescar}
              disabled={cargando}
              className="p-1.5 text-tb-faint hover:text-tb-text rounded-lg hover:bg-white/5 transition-colors"
              title="Actualizar inventario"
              aria-label="Actualizar alertas de inventario"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="stock-alert-cerrar"
              onClick={() => setCerrado(true)}
              className="p-1.5 text-tb-faint hover:text-tb-text rounded-lg hover:bg-white/5 transition-colors"
              aria-label="Cerrar alerta"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ── Lista expandida de productos ──────────────────────────────────── */}
        <div className={`overflow-hidden transition-all duration-300 ${expandido ? 'max-h-64 mt-4' : 'max-h-0'}`}>
          <div className="space-y-2 max-h-52 overflow-y-auto scrollbar-hide pr-1">
            {alertasImportantes.map((alerta) => (
              <div
                key={alerta.sku}
                className="flex items-center justify-between p-2.5 rounded-lg bg-black/20"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      alerta.nivelAlerta === NIVELES_ALERTA.CRITICO
                        ? 'bg-red-400'
                        : 'bg-yellow-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-tb-text truncate">
                      {alerta.nombre}
                    </p>
                    <p className="text-[10px] text-tb-faint font-mono">{alerta.sku}</p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 ml-3">
                  <p className={`text-xs font-semibold ${
                    alerta.nivelAlerta === NIVELES_ALERTA.CRITICO ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {alerta.stockActual} uds.
                  </p>
                  <p className="text-[10px] text-tb-faint">{alerta.diasRestantes} días</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
