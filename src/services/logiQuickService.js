/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — LogiQuick Service (Sistema T.I.D.E. — Módulo Logístico)
 *  Archivo: src/services/logiQuickService.js
 *
 *  Motor de decisión logística inteligente para Nariño, Colombia.
 *  Determina automáticamente la transportadora más eficiente para cada municipio
 *  garantizando entregas en máximo 3 días hábiles.
 *
 *  Transportadoras disponibles:
 *  • Servientrega     → Cobertura urbana, 1-2 días
 *  • Coordinadora     → Cobertura intermedia, 2 días
 *  • Interrapidísimo  → Cobertura rural/remota, 2-3 días
 * ══════════════════════════════════════════════════════════════════════════════
 */

// ─── Constantes de transportadoras ────────────────────────────────────────────
export const TRANSPORTADORAS = {
  SERVIENTREGA:    'Servientrega',
  COORDINADORA:    'Coordinadora',
  INTERRAPIDISIMO: 'Interrapidísimo',
}

// ─── Zonas logísticas de Nariño ───────────────────────────────────────────────
const ZONA = {
  URBANA:     'urbana',
  INTERMEDIA: 'intermedia',
  RURAL:      'rural',
}

/**
 * Mapa logístico completo de los municipios de Nariño.
 * Cada entrada define: transportadora asignada, tiempo de entrega,
 * zona geográfica y costo de envío estimado en COP.
 *
 * Criterios de asignación:
 * - URBANA:     Capitales de subregión, alta conectividad vial → Servientrega
 * - INTERMEDIA: Municipios con acceso pavimentado → Coordinadora
 * - RURAL:      Municipios con vías secundarias o terciarias → Interrapidísimo
 */
const MAPA_LOGISTICO = {
  // ─── Zona Urbana — Servientrega (1-2 días) ───────────────────────────────────
  'pasto':              { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 1, zona: ZONA.URBANA,     costo: 8500  },
  'ipiales':            { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 1, zona: ZONA.URBANA,     costo: 9000  },
  'tumaco':             { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 12000 },
  'túquerres':          { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 10000 },
  'tuquerres':          { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 10000 },
  'la unión':           { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 11000 },
  'la union':           { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 11000 },
  'samaniego':          { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 11500 },
  'barbacoas':          { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 2, zona: ZONA.URBANA,     costo: 13000 },

  // ─── Zona Intermedia — Coordinadora (2 días) ──────────────────────────────────
  'sandoná':            { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'sandona':            { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'linares':            { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'el tambo':           { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11500 },
  'consacá':            { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 10500 },
  'consaca':            { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 10500 },
  'nariño':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 10000 },
  'buesaco':            { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'albán':              { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'alban':              { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'yacuanquer':         { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 10500 },
  'tangua':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 10500 },
  'la florida':         { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'potosí':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11500 },
  'potosi':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11500 },
  'cumbal':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 12000 },
  'guachucal':          { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 12000 },
  'pupiales':           { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 12000 },
  'contadero':          { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11500 },
  'imués':              { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'imues':              { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'ospina':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11000 },
  'ancuyá':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11500 },
  'ancuya':             { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 11500 },
  'providencia':        { transportadora: TRANSPORTADORAS.COORDINADORA,    dias: 2, zona: ZONA.INTERMEDIA, costo: 12000 },

  // ─── Zona Rural — Interrapidísimo (2-3 días) ──────────────────────────────────
  'ricaurte':           { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 15000 },
  'cumbitara':          { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 15000 },
  'la llanada':         { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14500 },
  'leiva':              { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14500 },
  'el rosario':         { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14000 },
  'colón':              { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14000 },
  'colon':              { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14000 },
  'tablón de gómez':    { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14000 },
  'tablon de gomez':    { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14000 },
  'san pedro de cartago': { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,   costo: 15000 },
  'san pablo':          { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 15500 },
  'la tola':            { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 16000 },
  'magüí payán':        { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 18000 },
  'magui payan':        { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 18000 },
  'olaya herrera':      { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 17000 },
  'roberto payán':      { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 17000 },
  'roberto payan':      { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 17000 },
  'mosquera':           { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 16500 },
  'francisco pizarro':  { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 16000 },
  'el charco':          { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 17000 },
  'santa bárbara iscuandé': { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,  costo: 16000 },
  'iscuande':           { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 16000 },
  'chachagüí':          { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 2, zona: ZONA.RURAL,      costo: 13000 },
  'chachagui':          { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 2, zona: ZONA.RURAL,      costo: 13000 },
  'san bernardo':       { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 2, zona: ZONA.RURAL,      costo: 13500 },
  'arboleda':           { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14000 },
  'belén':              { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14500 },
  'belen':              { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 14500 },
  'génova':             { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 15000 },
  'genova':             { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 3, zona: ZONA.RURAL,      costo: 15000 },
  'la cruz':            { transportadora: TRANSPORTADORAS.INTERRAPIDISIMO, dias: 2, zona: ZONA.RURAL,      costo: 12500 },
  'san juan de pasto':  { transportadora: TRANSPORTADORAS.SERVIENTREGA,    dias: 1, zona: ZONA.URBANA,     costo: 8500  },
}

/**
 * Normaliza un nombre de municipio para búsqueda insensible a mayúsculas/
 * tildes y espacios extra.
 * @param {string} municipio - Nombre del municipio sin normalizar
 * @returns {string} Municipio en minúsculas y sin espacios extra
 */
function normalizarMunicipio(municipio) {
  return municipio
    .toLowerCase()
    .trim()
    .normalize('NFD')                          // Descompone caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '')           // Elimina los diacríticos
    .replace(/\s+/g, ' ')                      // Normaliza espacios múltiples
}

/**
 * Función principal de LogiQuick.
 * Determina la transportadora óptima para el municipio de Nariño dado.
 *
 * @param {string} municipio - Nombre del municipio de Nariño
 * @returns {{
 *   transportadora: string,
 *   tiempo_dias:    number,
 *   zona:           string,
 *   costo_envio:    number,
 *   municipio_norm: string,
 *   encontrado:     boolean,
 *   mensaje:        string
 * }}
 */
export function calcularLogistica(municipio) {
  if (!municipio || typeof municipio !== 'string') {
    return {
      transportadora: TRANSPORTADORAS.COORDINADORA,
      tiempo_dias:    3,
      zona:           ZONA.INTERMEDIA,
      costo_envio:    15000,
      municipio_norm: 'desconocido',
      encontrado:     false,
      mensaje:        '⚠️ Municipio no especificado. Se usará configuración predeterminada.',
    }
  }

  const municipioNorm = normalizarMunicipio(municipio)

  // ─── Búsqueda directa en el mapa ──────────────────────────────────────────
  const logistica = MAPA_LOGISTICO[municipioNorm]

  if (logistica) {
    const { transportadora, dias, zona, costo } = logistica
    return {
      transportadora,
      tiempo_dias:    dias,
      zona,
      costo_envio:    costo,
      municipio_norm: municipioNorm,
      encontrado:     true,
      mensaje: `✅ Entrega vía ${transportadora} en ${dias} día${dias > 1 ? 's' : ''} hábil${dias > 1 ? 'es' : ''}.`,
    }
  }

  // ─── Búsqueda parcial (si no coincide exactamente) ────────────────────────
  const claveCercana = Object.keys(MAPA_LOGISTICO).find(k =>
    k.includes(municipioNorm) || municipioNorm.includes(k)
  )

  if (claveCercana) {
    const logCercana = MAPA_LOGISTICO[claveCercana]
    return {
      transportadora: logCercana.transportadora,
      tiempo_dias:    logCercana.dias,
      zona:           logCercana.zona,
      costo_envio:    logCercana.costo,
      municipio_norm: claveCercana,
      encontrado:     true,
      mensaje: `✅ Municipio similar encontrado (${claveCercana}). Entrega vía ${logCercana.transportadora}.`,
    }
  }

  // ─── Municipio no encontrado — configuración por defecto segura ───────────
  console.warn(`[LogiQuick] Municipio no encontrado en mapa: "${municipio}". Usando Coordinadora como predeterminada.`)
  return {
    transportadora: TRANSPORTADORAS.COORDINADORA,
    tiempo_dias:    3,
    zona:           ZONA.INTERMEDIA,
    costo_envio:    15000,
    municipio_norm: municipioNorm,
    encontrado:     false,
    mensaje: `ℹ️ Municipio "${municipio}" no encontrado. Se asignará Coordinadora con entrega en 3 días hábiles.`,
  }
}

/**
 * Retorna todos los municipios de Nariño cubiertos por una transportadora.
 * @param {string} transportadora - Nombre de la transportadora
 * @returns {string[]} Lista de municipios cubiertos
 */
export function municipiosPorTransportadora(transportadora) {
  return Object.entries(MAPA_LOGISTICO)
    .filter(([, v]) => v.transportadora === transportadora)
    .map(([k]) => k)
}

/**
 * Retorna estadísticas de cobertura del sistema LogiQuick.
 * @returns {{ total: number, porZona: object, porTransportadora: object }}
 */
export function estadisticasLogistica() {
  const entradas = Object.values(MAPA_LOGISTICO)
  const total    = Object.keys(MAPA_LOGISTICO).length / 2 // ÷2 por duplicados con/sin tilde

  const porZona = entradas.reduce((acc, { zona }) => {
    acc[zona] = (acc[zona] || 0) + 1
    return acc
  }, {})

  const porTransportadora = entradas.reduce((acc, { transportadora }) => {
    acc[transportadora] = (acc[transportadora] || 0) + 1
    return acc
  }, {})

  return { total: Math.round(total), porZona, porTransportadora }
}
