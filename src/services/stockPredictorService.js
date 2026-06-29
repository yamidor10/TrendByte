/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — StockPredictor Service (Sistema T.I.D.E. — Módulo Predictivo)
 *  Archivo: src/services/stockPredictorService.js
 *
 *  Motor de análisis predictivo de inventario para TrendByte.
 *  Monitorea el stock disponible, calcula puntos de equilibrio y emite
 *  alertas tempranas para evitar quiebres de inventario.
 *
 *  Niveles de alerta:
 *  • CRITICO  → Stock ≤ 20% del mínimo mensual estimado (rojo)
 *  • BAJO     → Stock ≤ 50% del mínimo mensual estimado (amarillo)
 *  • NORMAL   → Stock suficiente para el mes (verde)
 *  • EXCESO   → Stock superior al 200% del máximo mensual (información)
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { supabase } from '../supabaseClient.js'

// ─── Constantes del modelo predictivo ────────────────────────────────────────
const NIVELES_ALERTA = {
  CRITICO: 'critico',
  BAJO:    'bajo',
  NORMAL:  'normal',
  EXCESO:  'exceso',
}

/**
 * Velocidad de venta mensual estimada por categoría (unidades/mes).
 * Basada en patrones de consumo de electrónicos en mercados emergentes.
 * Se usará cuando no exista historial real de ventas.
 */
const VELOCIDAD_VENTA_CATEGORIA = {
  'Smartphones':  15,  // Alta rotación
  'Laptops':       8,  // Rotación media-alta
  'Audio':        20,  // Alta rotación
  'Tablets':       6,  // Rotación media
  'Gaming':       12,  // Rotación media-alta
  'Accesorios':   30,  // Alta rotación
  'Smartwatches': 10,  // Rotación media
  'Cámaras':       5,  // Baja rotación
}

// Velocidad de venta mensual por defecto si la categoría no está mapeada
const VELOCIDAD_VENTA_DEFECTO = 10

/**
 * Calcula el nivel de alerta de stock para un producto específico.
 *
 * Fórmula del punto de equilibrio:
 *   punto_equilibrio = velocidad_venta_mensual × 1.5  (1.5 = buffer de seguridad 50%)
 *
 * @param {string} sku              - Código único del producto
 * @param {number} stockActual      - Unidades disponibles en inventario
 * @param {string} [categoria]      - Categoría del producto (para estimar venta)
 * @param {number} [ventasMensuales]- Ventas reales del último mes (opcional)
 * @returns {{
 *   sku:                string,
 *   stockActual:        number,
 *   velocidadVenta:     number,
 *   puntoEquilibrio:    number,
 *   nivelAlerta:        string,
 *   diasRestantes:      number,
 *   porcentajeStock:    number,
 *   recomendacion:      string,
 *   cantidadReorden:    number
 * }}
 */
export function analizarStock(sku, stockActual, categoria = '', ventasMensuales = null) {
  // 1️⃣ Determinar velocidad de venta mensual
  const velocidadVenta = ventasMensuales !== null
    ? ventasMensuales
    : (VELOCIDAD_VENTA_CATEGORIA[categoria] ?? VELOCIDAD_VENTA_DEFECTO)

  // 2️⃣ Calcular punto de equilibrio (stock mínimo recomendado)
  //    Buffer de 1.5 meses para absorber retrasos de reposición
  const puntoEquilibrio = Math.ceil(velocidadVenta * 1.5)

  // 3️⃣ Calcular métricas de inventario
  const diasRestantes    = velocidadVenta > 0
    ? Math.round((stockActual / velocidadVenta) * 30)
    : 999  // Stock eterno si la venta es 0

  const porcentajeStock  = Math.round((stockActual / puntoEquilibrio) * 100)

  // 4️⃣ Determinar nivel de alerta
  let nivelAlerta
  let recomendacion
  let cantidadReorden

  if (stockActual === 0) {
    nivelAlerta     = NIVELES_ALERTA.CRITICO
    recomendacion   = `🚨 QUIEBRE DE STOCK: Producto ${sku} sin unidades. Reorden inmediato urgente.`
    cantidadReorden = velocidadVenta * 3  // 3 meses de stock

  } else if (porcentajeStock <= 20) {
    nivelAlerta     = NIVELES_ALERTA.CRITICO
    recomendacion   = `🚨 CRÍTICO: ${sku} tiene solo ${stockActual} unidades (${diasRestantes} días). Reorden urgente.`
    cantidadReorden = velocidadVenta * 3

  } else if (porcentajeStock <= 50) {
    nivelAlerta     = NIVELES_ALERTA.BAJO
    recomendacion   = `⚠️ BAJO: ${sku} tiene ${stockActual} unidades (${diasRestantes} días). Considere reabastecer pronto.`
    cantidadReorden = velocidadVenta * 2

  } else if (porcentajeStock > 200) {
    nivelAlerta     = NIVELES_ALERTA.EXCESO
    recomendacion   = `ℹ️ EXCESO: ${sku} tiene ${stockActual} unidades (${diasRestantes} días de cobertura). Considere promociones.`
    cantidadReorden = 0

  } else {
    nivelAlerta     = NIVELES_ALERTA.NORMAL
    recomendacion   = `✅ NORMAL: ${sku} tiene ${stockActual} unidades (${diasRestantes} días de cobertura).`
    cantidadReorden = 0
  }

  // 5️⃣ Emitir log en consola con formato visual
  const emojis = {
    [NIVELES_ALERTA.CRITICO]: '🔴',
    [NIVELES_ALERTA.BAJO]:    '🟡',
    [NIVELES_ALERTA.NORMAL]:  '🟢',
    [NIVELES_ALERTA.EXCESO]:  '🔵',
  }

  console.log(
    `[StockPredictor] ${emojis[nivelAlerta]} ${sku} | ` +
    `Stock: ${stockActual} | Equilibrio: ${puntoEquilibrio} | ` +
    `Cobertura: ${diasRestantes} días | Nivel: ${nivelAlerta.toUpperCase()}`
  )

  return {
    sku,
    stockActual,
    velocidadVenta,
    puntoEquilibrio,
    nivelAlerta,
    diasRestantes,
    porcentajeStock: Math.min(porcentajeStock, 999),  // Cap en 999% para excesos extremos
    recomendacion,
    cantidadReorden: Math.ceil(cantidadReorden),
  }
}

/**
 * Analiza el inventario completo consultando Supabase.
 * Retorna el estado de todos los productos con sus niveles de alerta.
 *
 * @returns {Promise<{
 *   alertas:   Array,
 *   resumen:   { critico: number, bajo: number, normal: number, exceso: number },
 *   timestamp: string
 * }>}
 */
export async function obtenerAlertasInventario() {
  try {
    // Consultar todos los productos con su historial de ventas reciente
    const { data: productos, error } = await supabase
      .from('inventario_productos')
      .select('sku, nombre, stock_disponible, categoria, precio')
      .order('stock_disponible', { ascending: true })

    if (error) throw error

    if (!productos || productos.length === 0) {
      console.warn('[StockPredictor] No se encontraron productos en inventario.')
      return { alertas: [], resumen: { critico: 0, bajo: 0, normal: 0, exceso: 0 }, timestamp: new Date().toISOString() }
    }

    // Analizar cada producto
    const alertas = productos.map(producto =>
      analizarStock(
        producto.sku,
        producto.stock_disponible,
        producto.categoria,
      )
    )

    // Agregar información del producto a cada alerta
    const alertasCompletas = alertas.map((alerta, i) => ({
      ...alerta,
      nombre:   productos[i].nombre,
      precio:   productos[i].precio,
      categoria: productos[i].categoria,
    }))

    // Calcular resumen por nivel de alerta
    const resumen = alertasCompletas.reduce(
      (acc, { nivelAlerta }) => {
        acc[nivelAlerta] = (acc[nivelAlerta] || 0) + 1
        return acc
      },
      { critico: 0, bajo: 0, normal: 0, exceso: 0 }
    )

    // Ordenar: primero los críticos, luego bajos, normales y exceso
    const orden = { critico: 0, bajo: 1, normal: 2, exceso: 3 }
    alertasCompletas.sort((a, b) => orden[a.nivelAlerta] - orden[b.nivelAlerta])

    // Mostrar resumen en consola
    console.group('[StockPredictor] 📊 Reporte de Inventario TrendByte')
    console.log(`🔴 Críticos: ${resumen.critico} | 🟡 Bajos: ${resumen.bajo} | 🟢 Normales: ${resumen.normal} | 🔵 Exceso: ${resumen.exceso}`)
    console.table(alertasCompletas.map(a => ({
      SKU: a.sku,
      Nombre: a.nombre,
      Stock: a.stockActual,
      'Días restantes': a.diasRestantes,
      Nivel: a.nivelAlerta.toUpperCase(),
    })))
    console.groupEnd()

    return {
      alertas:   alertasCompletas,
      resumen,
      timestamp: new Date().toISOString(),
    }

  } catch (err) {
    console.error('[StockPredictor] Error al obtener inventario:', err.message)

    // Datos de respaldo para desarrollo sin Supabase conectado
    const productosRespaldo = [
      { sku: 'TB-SPH-001', nombre: 'Samsung Galaxy A55 5G',   stock_disponible: 28, categoria: 'Smartphones', precio: 1349000 },
      { sku: 'TB-LAP-002', nombre: 'Lenovo IdeaPad Slim 3',   stock_disponible: 12, categoria: 'Laptops',     precio: 2199000 },
      { sku: 'TB-AUD-003', nombre: 'Sony WH-1000XM5',         stock_disponible: 35, categoria: 'Audio',       precio: 1089000 },
      { sku: 'TB-TAB-004', nombre: 'iPad 10ª Generación',     stock_disponible: 8,  categoria: 'Tablets',     precio: 1699000 },
      { sku: 'TB-GAM-005', nombre: 'Control Xbox Series X',   stock_disponible: 4,  categoria: 'Gaming',      precio:  289000 },
    ]

    const alertas = productosRespaldo.map(p => ({
      ...analizarStock(p.sku, p.stock_disponible, p.categoria),
      nombre:    p.nombre,
      precio:    p.precio,
      categoria: p.categoria,
    }))

    const resumen = alertas.reduce(
      (acc, { nivelAlerta }) => { acc[nivelAlerta] = (acc[nivelAlerta] || 0) + 1; return acc },
      { critico: 0, bajo: 0, normal: 0, exceso: 0 }
    )

    return { alertas, resumen, timestamp: new Date().toISOString() }
  }
}

/**
 * Genera una recomendación de orden de compra para los productos con
 * nivel de alerta CRITICO o BAJO.
 *
 * @returns {Promise<Array<{ sku: string, nombre: string, cantidadReorden: number, urgencia: string }>>}
 */
export async function generarOrdenReabastecimiento() {
  const { alertas } = await obtenerAlertasInventario()

  const necesitanReorden = alertas.filter(a =>
    a.nivelAlerta === NIVELES_ALERTA.CRITICO ||
    a.nivelAlerta === NIVELES_ALERTA.BAJO
  )

  return necesitanReorden.map(a => ({
    sku:             a.sku,
    nombre:          a.nombre,
    stockActual:     a.stockActual,
    cantidadReorden: a.cantidadReorden,
    urgencia:        a.nivelAlerta === NIVELES_ALERTA.CRITICO ? '🚨 URGENTE' : '⚠️ PRONTO',
    diasRestantes:   a.diasRestantes,
  }))
}

// ─── Re-exportar constantes para uso en componentes ──────────────────────────
export { NIVELES_ALERTA }
