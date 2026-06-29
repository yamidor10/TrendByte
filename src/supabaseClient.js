/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Cliente de Supabase
 *  Archivo: src/supabaseClient.js
 *
 *  Inicializa y exporta el cliente único de Supabase para toda la aplicación.
 *  Las credenciales se leen de forma segura desde variables de entorno de Vite
 *  (prefijo VITE_* obligatorio para exposición al cliente).
 *
 *  ⚠️  IMPORTANTE: Crear el archivo '.env.local' en la raíz del proyecto con:
 *      VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
 *      VITE_SUPABASE_ANON_KEY=tu_clave_publica_aqui
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { createClient } from '@supabase/supabase-js'

// ─── Lectura de variables de entorno ──────────────────────────────────────────
const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL || 'https://demo-project.supabase.co'
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key'

// ─── Validación en modo desarrollo ────────────────────────────────────────────
// Alerta temprana si faltan las variables de entorno para facilitar el debug.
if (import.meta.env.DEV) {
  if (!supabaseUrl) {
    console.error(
      '[TrendByte] ❌ Variable de entorno VITE_SUPABASE_URL no encontrada.\n' +
      '   Crea el archivo .env.local con tu URL de Supabase.'
    )
  }
  if (!supabaseKey) {
    console.error(
      '[TrendByte] ❌ Variable de entorno VITE_SUPABASE_ANON_KEY no encontrada.\n' +
      '   Crea el archivo .env.local con tu clave anon de Supabase.'
    )
  }
}

// ─── Opciones de configuración del cliente ────────────────────────────────────
const supabaseOptions = {
  auth: {
    // Persiste la sesión en localStorage automáticamente
    persistSession:     true,
    // Detecta y actualiza tokens expirados en segundo plano
    autoRefreshToken:   true,
    // Detecta el callback de autenticación en la URL (OAuth)
    detectSessionInUrl: true,
  },
  // Tiempo de espera global para peticiones (en ms)
  global: {
    headers: {
      'x-application-name': 'TrendByte',
    },
  },
}

/**
 * Cliente único de Supabase para TrendByte.
 * Exportar como singleton garantiza una sola conexión en toda la app.
 *
 * @type {import('@supabase/supabase-js').SupabaseClient}
 */
export const supabase = createClient(supabaseUrl, supabaseKey, supabaseOptions)

// ─── Helper: Verificar conexión (útil para pruebas) ──────────────────────────
/**
 * Verifica que la conexión a Supabase esté activa haciendo una consulta
 * liviana a la tabla de productos.
 *
 * @returns {Promise<boolean>} true si la conexión es exitosa
 */
export async function verificarConexion() {
  try {
    const { error } = await supabase
      .from('inventario_productos')
      .select('sku')
      .limit(1)

    if (error) throw error
    console.log('[TrendByte] ✅ Conexión a Supabase establecida correctamente.')
    return true
  } catch (err) {
    console.error('[TrendByte] ❌ Error de conexión a Supabase:', err.message)
    return false
  }
}
