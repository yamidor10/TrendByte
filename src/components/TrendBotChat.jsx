/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente TrendBotChat
 *  Archivo: src/components/TrendBotChat.jsx
 *
 *  Widget flotante de chat con IA (TrendBot) ubicado en la esquina inferior derecha.
 *  Características:
 *  - Toggle abierto/cerrado con animación spring
 *  - Burbujas diferenciadas para usuario y bot
 *  - Indicador de escritura animado (3 puntos)
 *  - Scroll automático al último mensaje
 *  - Envío por Enter (Shift+Enter para nueva línea)
 *  - Sugerencias de preguntas rápidas
 *  - Integración con trendBotService.js
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  MessageCircle, X, Send, Bot, User, Zap, Minimize2, Sparkles
} from 'lucide-react'
import { enviarMensajeTrendBot } from '../services/trendBotService.js'

// ─── Mensaje inicial de bienvenida de TrendBot ────────────────────────────────
const MENSAJE_BIENVENIDA = {
  id:      'welcome',
  tipo:    'bot',
  texto:   `¡Hola! 👋 Soy **TrendBot**, tu asistente de IA en **TrendByte**.\n\nEstoy aquí para ayudarte a encontrar el mejor electrónico para ti. Puedo contarte sobre precios, disponibilidad, tiempos de entrega y mucho más.\n\n¿En qué te puedo ayudar hoy?`,
  hora:    new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
}

// ─── Preguntas rápidas sugeridas ──────────────────────────────────────────────
const PREGUNTAS_RAPIDAS = [
  '¿Qué smartphones tienen disponibles?',
  '¿Cuánto demora el envío a Pasto?',
  '¿Cuáles son sus métodos de pago?',
  '¿Tienen laptops en stock?',
]

/**
 * Renderiza texto de markdown simple (negrita y saltos de línea) como JSX.
 * @param {string} texto - Texto con markdown básico
 */
const TextoFormateado = ({ texto }) => {
  const partes = texto.split('\n').map((linea, i) => {
    // Procesar negrita **texto**
    const partesBold = linea.split(/(\*\*[^*]+\*\*)/g).map((p, j) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={j} className="font-semibold text-tb-text">{p.slice(2, -2)}</strong>
      }
      return p
    })
    return (
      <span key={i}>
        {partesBold}
        {i < texto.split('\n').length - 1 && <br />}
      </span>
    )
  })
  return <>{partes}</>
}

/**
 * Indicador de escritura animado (3 puntos rebotando).
 */
const IndicadorEscritura = () => (
  <div className="flex items-center gap-1.5 px-3 py-2.5">
    <span className="text-xs text-tb-muted">TrendBot está escribiendo</span>
    <div className="flex gap-1 ml-1">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-tb-cyan"
          style={{ animation: `bounceDots 1.2s ease-in-out ${i * 0.2}s infinite` }}
        />
      ))}
    </div>
  </div>
)

/**
 * Componente TrendBotChat — Widget flotante de IA.
 *
 * @param {{ clienteId?: string }} props
 */
export default function TrendBotChat({ clienteId = null }) {
  const [abierto,     setAbierto]     = useState(false)
  const [mensajes,    setMensajes]    = useState([MENSAJE_BIENVENIDA])
  const [inputTexto,  setInputTexto]  = useState('')
  const [cargando,    setCargando]    = useState(false)
  const [mostrarSugerencias, setMostrarSugerencias] = useState(true)

  const messagesEndRef = useRef(null)
  const inputRef       = useRef(null)
  const chatId         = useRef(`chat-${Date.now()}`)

  // Auto-scroll al final al agregar mensajes
  const scrollAlFinal = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollAlFinal()
  }, [mensajes, cargando, scrollAlFinal])

  // Enfocar input al abrir el chat
  useEffect(() => {
    if (abierto) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [abierto])

  // ─── Enviar mensaje ──────────────────────────────────────────────────────────
  const enviarMensaje = async (texto = inputTexto) => {
    const mensajeTexto = texto.trim()
    if (!mensajeTexto || cargando) return

    // Ocultar sugerencias tras el primer mensaje
    setMostrarSugerencias(false)
    setInputTexto('')

    // Agregar mensaje del usuario
    const msgUsuario = {
      id:   `msg-${Date.now()}`,
      tipo: 'usuario',
      texto: mensajeTexto,
      hora:  new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
    }
    setMensajes(prev => [...prev, msgUsuario])
    setCargando(true)

    try {
      // Llamar al servicio TrendBot
      const { respuesta } = await enviarMensajeTrendBot(mensajeTexto, clienteId)

      // Agregar respuesta del bot
      const msgBot = {
        id:   `bot-${Date.now()}`,
        tipo: 'bot',
        texto: respuesta,
        hora:  new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
      }
      setMensajes(prev => [...prev, msgBot])
    } catch {
      setMensajes(prev => [...prev, {
        id:   `error-${Date.now()}`,
        tipo: 'bot',
        texto: 'Ocurrió un error. Por favor intenta de nuevo. 🔧',
        hora:  new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
      }])
    } finally {
      setCargando(false)
    }
  }

  // Manejar tecla Enter/Shift+Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviarMensaje()
    }
  }

  // Limpiar conversación
  const limpiarChat = () => {
    setMensajes([MENSAJE_BIENVENIDA])
    setMostrarSugerencias(true)
  }

  return (
    <>
      {/* ── Widget flotante ──────────────────────────────────────────────────── */}
      <div
        id="trendbotchat-widget"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3"
        role="complementary"
        aria-label="Chat con TrendBot"
      >
        {/* ── Ventana de chat ─────────────────────────────────────────────── */}
        <div
          className={`transition-all duration-300 origin-bottom-right ${
            abierto
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-90 pointer-events-none'
          } w-[calc(100vw-2rem)] sm:w-[360px] max-w-[360px]`}
        >
          <div
            id="trendbotchat-ventana"
            className="glass-card flex flex-col overflow-hidden"
            style={{ height: '70vh', maxHeight: '520px' }}
          >
            {/* ── Cabecera del chat ─────────────────────────────────────── */}
            <div className="flex items-center justify-between p-4 border-b border-tb-border bg-gradient-to-r from-tb-surface2 to-tb-surface flex-shrink-0">
              <div className="flex items-center gap-3">
                {/* Avatar del bot */}
                <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-tb-cyan to-tb-purple flex items-center justify-center flex-shrink-0 shadow-cyan">
                  <Bot className="w-5 h-5 text-white" />
                  {/* Indicador online */}
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-tb-success border-2 border-tb-surface" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-tb-text">TrendBot</span>
                    <Sparkles className="w-3 h-3 text-tb-cyan" />
                  </div>
                  <span className="text-[11px] text-tb-muted">Asistente IA • TrendByte</span>
                </div>
              </div>

              {/* Controles del header */}
              <div className="flex items-center gap-1">
                <button
                  id="trendbotchat-btn-limpiar"
                  onClick={limpiarChat}
                  className="p-1.5 text-tb-faint hover:text-tb-muted rounded-lg hover:bg-white/5 transition-colors"
                  title="Nueva conversación"
                  aria-label="Iniciar nueva conversación"
                >
                  <Zap className="w-3.5 h-3.5" />
                </button>
                <button
                  id="trendbotchat-btn-minimizar"
                  onClick={() => setAbierto(false)}
                  className="p-1.5 text-tb-faint hover:text-tb-muted rounded-lg hover:bg-white/5 transition-colors"
                  aria-label="Minimizar chat"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ── Área de mensajes ─────────────────────────────────────── */}
            <div
              id="trendbotchat-mensajes"
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide"
            >
              {/* Sugerencias de preguntas rápidas */}
              {mostrarSugerencias && (
                <div className="animate-fade-in">
                  <p className="text-[11px] text-tb-faint text-center mb-3">
                    ✨ Preguntas frecuentes
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PREGUNTAS_RAPIDAS.map((pregunta, i) => (
                      <button
                        key={i}
                        id={`trendbotchat-sugerencia-${i}`}
                        onClick={() => enviarMensaje(pregunta)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-tb-border text-tb-muted hover:text-tb-cyan hover:border-tb-cyan/40 hover:bg-tb-cyan/5 transition-all"
                      >
                        {pregunta}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Lista de mensajes */}
              {mensajes.map(msg => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 animate-slide-up ${
                    msg.tipo === 'usuario' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      msg.tipo === 'bot'
                        ? 'bg-gradient-to-br from-tb-cyan to-tb-purple'
                        : 'bg-tb-surface2 border border-tb-border'
                    }`}
                  >
                    {msg.tipo === 'bot'
                      ? <Bot className="w-4 h-4 text-white" />
                      : <User className="w-4 h-4 text-tb-muted" />
                    }
                  </div>

                  {/* Burbuja de mensaje */}
                  <div className={`max-w-[75%] ${msg.tipo === 'usuario' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.tipo === 'usuario'
                          ? 'bg-gradient-to-br from-tb-cyan/20 to-tb-purple/20 border border-tb-cyan/20 text-tb-text rounded-tr-sm'
                          : 'bg-tb-surface2 border border-tb-border text-tb-muted rounded-tl-sm'
                      }`}
                    >
                      <TextoFormateado texto={msg.texto} />
                    </div>
                    {/* Hora */}
                    <span className="text-[10px] text-tb-faint px-1">{msg.hora}</span>
                  </div>
                </div>
              ))}

              {/* Indicador de escritura */}
              {cargando && (
                <div className="flex gap-2.5 animate-fade-in">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-tb-cyan to-tb-purple flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-tb-surface2 border border-tb-border rounded-2xl rounded-tl-sm">
                    <IndicadorEscritura />
                  </div>
                </div>
              )}

              {/* Ancla para scroll automático */}
              <div ref={messagesEndRef} />
            </div>

            {/* ── Input de mensaje ─────────────────────────────────────── */}
            <div className="p-3 border-t border-tb-border flex-shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  id="trendbotchat-input"
                  ref={inputRef}
                  value={inputTexto}
                  onChange={e => setInputTexto(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Escribe tu consulta..."
                  disabled={cargando}
                  rows={1}
                  className="input-modern flex-1 resize-none text-sm py-2.5 min-h-[40px] max-h-24"
                  style={{ lineHeight: '1.5' }}
                  aria-label="Mensaje para TrendBot"
                />
                <button
                  id="trendbotchat-btn-enviar"
                  onClick={() => enviarMensaje()}
                  disabled={!inputTexto.trim() || cargando}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                    inputTexto.trim() && !cargando
                      ? 'bg-gradient-to-br from-tb-cyan to-tb-purple text-white shadow-cyan hover:shadow-glow-sm hover:-translate-y-0.5'
                      : 'bg-tb-surface2 text-tb-faint cursor-not-allowed'
                  }`}
                  aria-label="Enviar mensaje"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-tb-faint text-center mt-2">
                TrendBot · IA generativa para electrónicos en Nariño
              </p>
            </div>
          </div>
        </div>

        {/* ── Botón de toggle (FAB) ────────────────────────────────────────── */}
        <button
          id="trendbotchat-btn-toggle"
          onClick={() => setAbierto(!abierto)}
          className={`relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-purple transition-all duration-300 hover:scale-110 ${
            abierto
              ? 'bg-tb-surface border border-tb-border text-tb-muted'
              : 'bg-gradient-to-br from-tb-cyan to-tb-purple text-white animate-glow-cyan'
          }`}
          aria-label={abierto ? 'Cerrar TrendBot' : 'Abrir TrendBot'}
          aria-expanded={abierto}
        >
          {abierto ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <MessageCircle className="w-6 h-6" />
              {/* Badge de mensajes no leídos */}
              {mensajes.length > 1 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-tb-danger text-white text-[10px] font-bold flex items-center justify-center">
                  {Math.min(mensajes.length - 1, 9)}
                </span>
              )}
            </>
          )}
        </button>
      </div>
    </>
  )
}
