/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — TrendBot Service (Sistema T.I.D.E. — Módulo de IA)
 *  Archivo: src/services/trendBotService.js
 *
 *  Gestiona las interacciones con el asistente TrendBot:
 *  1. Recibe el mensaje del usuario
 *  2. Consulta el catálogo de productos desde Supabase
 *  3. Genera una respuesta contextualizada basada en palabras clave (simulación LLM)
 *  4. Registra la interacción en la tabla 'interacciones_chatbot' de Supabase
 *  5. Retorna la respuesta al componente de UI
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { supabase } from '../supabaseClient.js'

// ─── Base de conocimiento estática (respaldo si Supabase no está disponible) ───
const CATALOGO_FALLBACK = [
  { sku: 'TB-SPH-001', nombre: 'Samsung Galaxy A55 5G',        precio: 1349000, categoria: 'Smartphones', stock_disponible: 28 },
  { sku: 'TB-LAP-002', nombre: 'Lenovo IdeaPad Slim 3',        precio: 2199000, categoria: 'Laptops',     stock_disponible: 12 },
  { sku: 'TB-AUD-003', nombre: 'Sony WH-1000XM5',              precio: 1089000, categoria: 'Audio',       stock_disponible: 35 },
  { sku: 'TB-TAB-004', nombre: 'iPad 10ª Generación',          precio: 1699000, categoria: 'Tablets',     stock_disponible: 8  },
  { sku: 'TB-GAM-005', nombre: 'Control Xbox Series X',        precio:  289000, categoria: 'Gaming',      stock_disponible: 4  },
]

// ─── Respuestas predefinidas por intención del usuario ────────────────────────
const INTENCIONES = {
  saludo:     /hola|buenas|buenos|hey|saludos|qué tal/i,
  precio:     /precio|costo|valor|cuánto|cuanto|vale|cobran/i,
  stock:      /stock|disponible|hay|tienen|disponibilidad|queda/i,
  envio:      /envío|envio|demora|llega|despacho|transporta|entrega|días/i,
  garantia:   /garantía|garantia|defecto|falla|daño|roto/i,
  pago:       /pago|pagos|cuotas|financiar|crédito|credito|tarjeta|transferencia/i,
  catalogo:   /catálogo|catalogo|productos|qué tienen|que tienen|mostrar|ver|lista/i,
  telefono:   /teléfono|telefono|celular|móvil|movil|smartphone/i,
  laptop:     /laptop|portátil|portatil|computador|pc|notebook/i,
  audio:      /audífono|audifono|auricular|parlante|sonido|música|musica/i,
  tablet:     /tablet|ipad|tableta/i,
  gaming:     /control|gamepad|gaming|juego|videojuego|xbox|playstation/i,
  despedida:  /gracias|hasta luego|chao|adiós|adios|bye/i,
}

/**
 * Formatea un número como precio en pesos colombianos (COP).
 * @param {number} precio - Precio numérico
 * @returns {string} Precio formateado (ej: "$1.349.000")
 */
const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(precio)

/**
 * Obtiene el catálogo completo de productos desde Supabase.
 * Si falla, retorna el catálogo de respaldo local.
 * @returns {Promise<Array>} Lista de productos
 */
async function obtenerCatalogo() {
  try {
    const { data, error } = await supabase
      .from('inventario_productos')
      .select('sku, nombre, precio, categoria, stock_disponible, descripcion')
      .order('categoria')

    if (error) throw error
    return data || CATALOGO_FALLBACK
  } catch {
    console.warn('[TrendBot] Usando catálogo local de respaldo.')
    return CATALOGO_FALLBACK
  }
}

/**
 * Motor de generación de respuestas basado en análisis de intención.
 * Simula el comportamiento de un LLM contextualizado con el catálogo.
 *
 * @param {string} mensaje - Mensaje del usuario
 * @param {Array}  catalogo - Lista de productos disponibles
 * @returns {string} Respuesta generada por TrendBot
 */
function generarRespuesta(mensaje, catalogo) {
  const msg = mensaje.toLowerCase()

  // ─── Saludo ─────────────────────────────────────────────────────────────────
  if (INTENCIONES.saludo.test(msg)) {
    return `¡Hola! 👋 Bienvenido a **TrendByte**, tu tienda de electrónicos en Nariño.\n\n` +
           `Soy **TrendBot**, tu asistente de IA. Puedo ayudarte con:\n` +
           `• 📱 Información de productos\n` +
           `• 💰 Precios y disponibilidad\n` +
           `• 🚚 Tiempos de entrega\n` +
           `• 💳 Métodos de pago\n\n` +
           `¿En qué te puedo ayudar hoy?`
  }

  // ─── Despedida ───────────────────────────────────────────────────────────────
  if (INTENCIONES.despedida.test(msg)) {
    return `¡Hasta pronto! 🌟 Fue un placer atenderte.\n\n` +
           `Recuerda que en **TrendByte** siempre encontrarás la mejor tecnología con entrega en menos de 3 días hábiles a cualquier municipio de Nariño. ¡Vuelve pronto! 🚀`
  }

  // ─── Catálogo completo ───────────────────────────────────────────────────────
  if (INTENCIONES.catalogo.test(msg)) {
    const lista = catalogo
      .map(p => `• **${p.nombre}** — ${formatearPrecio(p.precio)} (${p.stock_disponible} unidades)`)
      .join('\n')
    return `📦 **Nuestro catálogo actual:**\n\n${lista}\n\n¿Te interesa alguno en especial? ¡Pregúntame sobre especificaciones, precio o disponibilidad! 😊`
  }

  // ─── Consultas de precio ─────────────────────────────────────────────────────
  if (INTENCIONES.precio.test(msg)) {
    // Buscar producto específico mencionado en el mensaje
    const productoEncontrado = catalogo.find(p =>
      msg.includes(p.nombre.toLowerCase()) ||
      msg.includes(p.sku.toLowerCase()) ||
      msg.includes(p.categoria.toLowerCase())
    )

    if (productoEncontrado) {
      return `💰 El **${productoEncontrado.nombre}** tiene un precio de **${formatearPrecio(productoEncontrado.precio)}**.\n\n` +
             `📦 Stock disponible: ${productoEncontrado.stock_disponible} unidades.\n\n` +
             `¿Te gustaría conocer más especificaciones o proceder con la compra?`
    }

    // Mostrar rango de precios general
    const precios = catalogo.map(p => p.precio)
    const min = Math.min(...precios)
    const max = Math.max(...precios)
    return `💰 **Nuestros precios van desde ${formatearPrecio(min)} hasta ${formatearPrecio(max)}**.\n\n` +
           `Dime qué tipo de producto buscas y te doy el precio exacto: smartphones, laptops, audífonos, tablets o accesorios gaming. 🎯`
  }

  // ─── Consultas de stock ──────────────────────────────────────────────────────
  if (INTENCIONES.stock.test(msg)) {
    const conStock = catalogo.filter(p => p.stock_disponible > 5)
    const sinStock = catalogo.filter(p => p.stock_disponible <= 5)

    let respuesta = `📦 **Disponibilidad actual en TrendByte:**\n\n`
    respuesta += `✅ **Con buena disponibilidad:**\n`
    respuesta += conStock.map(p => `• ${p.nombre}: ${p.stock_disponible} unidades`).join('\n')

    if (sinStock.length > 0) {
      respuesta += `\n\n⚠️ **Últimas unidades:**\n`
      respuesta += sinStock.map(p => `• ${p.nombre}: solo ${p.stock_disponible} unidades`).join('\n')
    }

    return respuesta + '\n\n¿Te interesa reservar alguno?'
  }

  // ─── Consultas de envío ──────────────────────────────────────────────────────
  if (INTENCIONES.envio.test(msg)) {
    return `🚚 **Sistema LogiQuick de TrendByte:**\n\n` +
           `Entregamos en **todos los municipios de Nariño** en máximo **3 días hábiles** con:\n\n` +
           `• 📦 **Servientrega** — Zona urbana (Pasto, Ipiales, Tumaco): 1-2 días\n` +
           `• 🚛 **Coordinadora** — Zona intermedia: 2 días\n` +
           `• 🏔️ **Interrapidísimo** — Municipios rurales: 2-3 días\n\n` +
           `El costo de envío se calcula según tu municipio. ¿Desde dónde realizas la compra?`
  }

  // ─── Garantía ────────────────────────────────────────────────────────────────
  if (INTENCIONES.garantia.test(msg)) {
    return `🛡️ **Política de Garantía TrendByte:**\n\n` +
           `• ✅ **Garantía del fabricante** incluida (6 a 24 meses según producto)\n` +
           `• 🔄 **Cambios en 30 días** por defectos de fábrica\n` +
           `• 📞 **Soporte técnico** vía chat y WhatsApp\n` +
           `• 🏪 **Servicio autorizado** en Pasto e Ipiales\n\n` +
           `¿Tienes algún inconveniente con un producto comprado?`
  }

  // ─── Métodos de pago ─────────────────────────────────────────────────────────
  if (INTENCIONES.pago.test(msg)) {
    return `💳 **Métodos de pago disponibles en TrendByte:**\n\n` +
           `• 💳 Tarjeta de crédito (hasta 36 cuotas sin interés en productos seleccionados)\n` +
           `• 💸 Transferencia bancaria (Bancolombia, Nequi, Daviplata)\n` +
           `• 💵 Efecty / Baloto\n` +
           `• 📱 PSE — Pago Seguro en Línea\n\n` +
           `¿Con qué método deseas pagar?`
  }

  // ─── Categorías específicas ──────────────────────────────────────────────────
  const categoriaMap = {
    [INTENCIONES.telefono.source]: 'Smartphones',
    [INTENCIONES.laptop.source]:   'Laptops',
    [INTENCIONES.audio.source]:    'Audio',
    [INTENCIONES.tablet.source]:   'Tablets',
    [INTENCIONES.gaming.source]:   'Gaming',
  }

  for (const [patron, categoria] of Object.entries(categoriaMap)) {
    if (new RegExp(patron, 'i').test(msg)) {
      const productos = catalogo.filter(p => p.categoria === categoria)
      if (productos.length > 0) {
        const lista = productos
          .map(p => `• **${p.nombre}**: ${formatearPrecio(p.precio)} — ${p.stock_disponible} disponibles`)
          .join('\n')
        return `📱 **${categoria} disponibles en TrendByte:**\n\n${lista}\n\n¿Quieres más información sobre alguno?`
      }
    }
  }

  // ─── Respuesta genérica (fallback) ───────────────────────────────────────────
  return `Entiendo tu consulta sobre "_${mensaje}_" 🤔\n\n` +
         `Puedo ayudarte con información sobre:\n` +
         `• 📱 Smartphones, 💻 Laptops, 🎧 Audífonos, 📟 Tablets, 🎮 Gaming\n` +
         `• 💰 Precios y disponibilidad\n` +
         `• 🚚 Tiempos de entrega a tu municipio\n` +
         `• 💳 Métodos de pago\n\n` +
         `¿Puedes ser más específico? Estoy aquí para ayudarte. 😊`
}

/**
 * Función principal del servicio TrendBot.
 * Orquesta la consulta al catálogo, generación de respuesta y registro en Supabase.
 *
 * @param {string}      mensaje   - Mensaje enviado por el usuario
 * @param {string|null} clienteId - UUID del cliente (null si es anónimo)
 * @returns {Promise<{ respuesta: string, fecha: string, error: string|null }>}
 */
export async function enviarMensajeTrendBot(mensaje, clienteId = null) {
  // Validación de entrada
  if (!mensaje || mensaje.trim().length === 0) {
    return {
      respuesta: 'Por favor escribe tu consulta. ¡Estoy aquí para ayudarte! 😊',
      fecha: new Date().toISOString(),
      error: null,
    }
  }

  try {
    // 1️⃣ Obtener catálogo actualizado desde Supabase
    const catalogo = await obtenerCatalogo()

    // 2️⃣ Generar respuesta contextualizada
    const respuesta = generarRespuesta(mensaje.trim(), catalogo)
    const fecha     = new Date().toISOString()

    // 3️⃣ Registrar interacción en Supabase (sin bloquear la respuesta al usuario)
    registrarInteraccion(mensaje, respuesta, clienteId)

    return { respuesta, fecha, error: null }

  } catch (err) {
    console.error('[TrendBot] Error en el servicio:', err)
    return {
      respuesta: '¡Ups! Ocurrió un error técnico. Por favor intenta de nuevo en unos segundos. 🔧',
      fecha: new Date().toISOString(),
      error: err.message,
    }
  }
}

/**
 * Registra una interacción en la tabla 'interacciones_chatbot' de Supabase.
 * Se ejecuta de forma asíncrona sin bloquear la respuesta al usuario.
 *
 * @param {string}      mensajeUsuario - Texto del usuario
 * @param {string}      respuestaBot   - Respuesta generada por TrendBot
 * @param {string|null} clienteId      - UUID del cliente (opcional)
 */
async function registrarInteraccion(mensajeUsuario, respuestaBot, clienteId) {
  try {
    const { error } = await supabase
      .from('interacciones_chatbot')
      .insert({
        cliente_id:      clienteId,
        mensaje_usuario: mensajeUsuario,
        respuesta_bot:   respuestaBot,
      })

    if (error) {
      console.warn('[TrendBot] No se pudo registrar la interacción:', error.message)
    }
  } catch (err) {
    console.warn('[TrendBot] Error al registrar interacción:', err.message)
  }
}

/**
 * Obtiene el historial de interacciones de un cliente específico.
 *
 * @param {string} clienteId - UUID del cliente
 * @param {number} limite    - Número máximo de registros (default: 20)
 * @returns {Promise<Array>} Historial de interacciones
 */
export async function obtenerHistorialChat(clienteId, limite = 20) {
  try {
    const { data, error } = await supabase
      .from('interacciones_chatbot')
      .select('*')
      .eq('cliente_id', clienteId)
      .order('fecha_interaccion', { ascending: false })
      .limit(limite)

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('[TrendBot] Error al obtener historial:', err.message)
    return []
  }
}
